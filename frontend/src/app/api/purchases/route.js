import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin, supabaseAdmin } from '@/lib/supabaseServer'
import { toCamel, toCamelList } from '@/lib/serialize'

// List all purchases, newest first (admin only)
export async function GET(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase
      .from('purchases')
      .select('*, suppliers(name)')
      .order('created_at', { ascending: false })
    if (error) throw error

    const purchases = (data || []).map(({ suppliers, ...row }) => ({
      ...toCamel(row),
      supplierName: suppliers?.name || null,
    }))
    return NextResponse.json(purchases)
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

// Create a purchase: verifies items/prices server-side, writes purchase +
// purchase_items, moves stock in via the apply_stock_movement RPC (service
// role — see database/supabase_schema.sql), and records a payment if any
// amount was paid upfront. Compensates (deletes the purchase) if a later
// step fails, so a purchase row never survives without its stock/payment.
export async function POST(request) {
  try {
    const { user, error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const body = await request.json()
    const { supplierId, purchaseDate, items, discount, amountPaid, paymentMethod, referenceNumber, notes } = body

    if (!supplierId) return NextResponse.json({ message: 'Supplier is required' }, { status: 400 })
    if (!items || items.length === 0) return NextResponse.json({ message: 'No purchase items' }, { status: 400 })

    const supabase = supabaseForRequest(request)
    const admin = supabaseAdmin()

    const { data: supplier, error: supplierError } = await supabase
      .from('suppliers').select('id').eq('id', supplierId).maybeSingle()
    if (supplierError) throw supplierError
    if (!supplier) return NextResponse.json({ message: 'Supplier not found' }, { status: 404 })

    // Verify products exist and compute totals server-side (never trust frontend math)
    let subtotal = 0
    let tax = 0
    const purchaseItems = []
    for (const item of items) {
      const quantity = Number(item.quantity)
      const unitCost = Number(item.unitCost)
      const taxRate = Number(item.taxRate) || 0
      if (!item.productId || !(quantity > 0) || !(unitCost >= 0)) {
        return NextResponse.json({ message: 'Each item needs a product, quantity > 0, and unit cost' }, { status: 400 })
      }
      const { data: product, error: prodError } = await supabase
        .from('products').select('id').eq('id', item.productId).maybeSingle()
      if (prodError) throw prodError
      if (!product) return NextResponse.json({ message: `Product not found: ${item.productId}` }, { status: 404 })

      const lineSubtotal = quantity * unitCost
      const lineTax = lineSubtotal * (taxRate / 100)
      subtotal += lineSubtotal
      tax += lineTax
      purchaseItems.push({ product_id: item.productId, quantity, unit_cost: unitCost, tax_rate: taxRate, line_total: lineSubtotal + lineTax })
    }

    const discountAmount = Number(discount) || 0
    const total = subtotal - discountAmount + tax
    const paid = Number(amountPaid) || 0
    const balanceDue = total - paid
    const purchaseNumber = `PO-${Date.now().toString().slice(-8)}`

    const { data: purchase, error: purchaseError } = await supabase
      .from('purchases')
      .insert({
        purchase_number: purchaseNumber,
        supplier_id: supplierId,
        purchase_date: purchaseDate || new Date().toISOString().slice(0, 10),
        subtotal, discount: discountAmount, tax, total,
        amount_paid: paid, balance_due: balanceDue,
        status: 'COMPLETED',
        notes: notes || null,
      })
      .select()
      .single()
    if (purchaseError) throw purchaseError

    try {
      const { error: itemsError } = await supabase
        .from('purchase_items')
        .insert(purchaseItems.map(pi => ({ ...pi, purchase_id: purchase.id })))
      if (itemsError) throw itemsError

      for (const pi of purchaseItems) {
        const { error: stockError } = await admin.rpc('apply_stock_movement', {
          p_product_id: pi.product_id,
          p_delta: pi.quantity,
          p_type: 'PURCHASE',
          p_reference_type: 'purchase',
          p_reference_id: purchase.id,
          p_note: null,
        })
        if (stockError) throw stockError
      }

      if (paid > 0) {
        const { error: paymentError } = await supabase
          .from('payments')
          .insert({
            amount: paid,
            method: paymentMethod || 'CASH',
            reference_number: referenceNumber || null,
            purchase_id: purchase.id,
            supplier_id: supplierId,
            notes: null,
          })
        if (paymentError) throw paymentError
      }

      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'CREATE',
        entity_type: 'purchase',
        entity_id: purchase.id,
        new_value: { purchase_number: purchaseNumber, supplier_id: supplierId, total, amount_paid: paid },
      })
    } catch (innerError) {
      await admin.from('purchases').delete().eq('id', purchase.id)
      throw innerError
    }

    return NextResponse.json(toCamel(purchase), { status: 201 })
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 400 })
  }
}

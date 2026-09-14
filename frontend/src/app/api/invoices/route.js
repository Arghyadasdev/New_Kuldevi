import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin, supabaseAdmin } from '@/lib/supabaseServer'
import { toCamel, toCamelList } from '@/lib/serialize'

// List all invoices, newest first (admin only)
export async function GET(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase
      .from('invoices').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return NextResponse.json(toCamelList(data))
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

// Create + persist an invoice (admin only). Computes totals server-side from
// settings.tax_rate, gets an atomic invoice number from next_invoice_number(),
// and records an initial payment if any amount was paid upfront. WhatsApp
// sharing is a separate, optional action the UI takes after this succeeds —
// the invoice exists in the database regardless of whether it's ever shared.
export async function POST(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const body = await request.json()
    const { customer, items, notes, amountPaid, paymentMethod } = body

    const cleanItems = (items || []).filter(i => i.name && Number(i.qty) > 0)
    if (cleanItems.length === 0) {
      return NextResponse.json({ message: 'No invoice items' }, { status: 400 })
    }

    const supabase = supabaseForRequest(request)
    const admin = supabaseAdmin()

    const { data: settings, error: settingsError } = await supabase
      .from('settings').select('tax_rate').eq('id', 1).maybeSingle()
    if (settingsError) throw settingsError
    const taxRate = Number(settings?.tax_rate) || 0

    const subtotal = cleanItems.reduce((sum, i) => sum + Number(i.qty) * Number(i.price), 0)
    const tax = subtotal * (taxRate / 100)
    const total = subtotal + tax
    const paid = Number(amountPaid) || 0
    const balanceDue = total - paid

    const { data: invoiceNumber, error: numError } = await admin.rpc('next_invoice_number')
    if (numError) throw numError

    let status = 'COMPLETED'
    if (paid > 0 && paid < total) status = 'PARTIALLY_PAID'
    else if (paid >= total && total > 0) status = 'PAID'

    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert({
        invoice_number: invoiceNumber,
        source: 'manual',
        customer_name: customer?.name || null,
        customer_phone: customer?.phone || null,
        customer_address: customer?.address || null,
        items: cleanItems.map(i => ({ name: i.name, qty: Number(i.qty), price: Number(i.price) })),
        subtotal, tax, total,
        amount_paid: paid, balance_due: balanceDue,
        status,
        notes: notes || null,
      })
      .select()
      .single()
    if (error) throw error

    if (paid > 0) {
      const { error: paymentError } = await supabase
        .from('payments')
        .insert({ amount: paid, method: paymentMethod || 'CASH', invoice_id: invoice.id })
      if (paymentError) throw paymentError
    }

    return NextResponse.json(toCamel(invoice), { status: 201 })
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 400 })
  }
}

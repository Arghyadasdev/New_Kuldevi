import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin } from '@/lib/supabaseServer'
import { toCamel, toCamelList } from '@/lib/serialize'

// Get single purchase with items and supplier name (admin only)
export async function GET(request, { params }) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const { id } = await params
    const supabase = supabaseForRequest(request)

    const { data: purchase, error: purchaseError } = await supabase
      .from('purchases').select('*, suppliers(name)').eq('id', id).maybeSingle()
    if (purchaseError) throw purchaseError
    if (!purchase) return NextResponse.json({ message: 'Purchase not found' }, { status: 404 })

    const { data: items, error: itemsError } = await supabase
      .from('purchase_items').select('*, products(name, sku)').eq('purchase_id', id)
    if (itemsError) throw itemsError

    const { suppliers, ...purchaseRow } = purchase
    return NextResponse.json({
      ...toCamel(purchaseRow),
      supplierName: suppliers?.name || null,
      items: (items || []).map(({ products, ...item }) => ({
        ...toCamel(item),
        productName: products?.name || null,
        productSku: products?.sku || null,
      })),
    })
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

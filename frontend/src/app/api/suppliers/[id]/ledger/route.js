import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin } from '@/lib/supabaseServer'
import { toCamel, toCamelList } from '@/lib/serialize'

// Supplier ledger: opening payable + purchases - payments (spec formula)
export async function GET(request, { params }) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const { id } = await params
    const supabase = supabaseForRequest(request)

    const { data: supplier, error: supplierError } = await supabase
      .from('suppliers').select('*').eq('id', id).maybeSingle()
    if (supplierError) throw supplierError
    if (!supplier) return NextResponse.json({ message: 'Supplier not found' }, { status: 404 })

    const { data: purchases, error: purchasesError } = await supabase
      .from('purchases').select('*').eq('supplier_id', id).order('created_at', { ascending: false })
    if (purchasesError) throw purchasesError

    const { data: payments, error: paymentsError } = await supabase
      .from('payments').select('*').eq('supplier_id', id).order('created_at', { ascending: false })
    if (paymentsError) throw paymentsError

    const totalPurchases = (purchases || []).reduce((sum, p) => sum + Number(p.total), 0)
    const totalPaid = (payments || []).reduce((sum, p) => sum + Number(p.amount), 0)
    const balance = Number(supplier.opening_balance) + totalPurchases - totalPaid

    return NextResponse.json({
      supplier: toCamel(supplier),
      openingBalance: Number(supplier.opening_balance),
      totalPurchases,
      totalPaid,
      balance,
      purchases: toCamelList(purchases),
      payments: toCamelList(payments),
    })
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin } from '@/lib/supabaseServer'
import { toCamel } from '@/lib/serialize'

// Get store settings (public — needed for storefront display and tax display)
export async function GET(request) {
  try {
    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle()
    if (error) throw error
    return NextResponse.json(toCamel(data))
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

// Update store settings (admin only). invoice_seq is system-managed — never accepted here.
export async function PUT(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const body = await request.json()
    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase
      .from('settings')
      .update({
        business_name: body.businessName,
        address: body.address || null,
        phone: body.phone || null,
        email: body.email || null,
        gst: body.gst || null,
        tax_rate: body.taxRate != null ? Number(body.taxRate) : 0,
        currency: body.currency || 'INR',
        invoice_prefix: body.invoicePrefix || 'KS',
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
      .select()
      .single()
    if (error) throw error
    return NextResponse.json(toCamel(data))
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 400 })
  }
}

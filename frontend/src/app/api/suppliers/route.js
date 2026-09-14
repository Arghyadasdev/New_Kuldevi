import { NextResponse } from 'next/server'
import { supabaseForRequest, requireAdmin } from '@/lib/supabaseServer'
import { toCamel, toCamelList } from '@/lib/serialize'

// List all suppliers (admin only)
export async function GET(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase.from('suppliers').select('*').order('name', { ascending: true })
    if (error) throw error
    return NextResponse.json(toCamelList(data))
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 })
  }
}

// Create supplier (admin only)
export async function POST(request) {
  try {
    const { error: authError } = await requireAdmin(request)
    if (authError) return NextResponse.json({ message: authError.message }, { status: authError.status })

    const body = await request.json()
    if (!body.name) {
      return NextResponse.json({ message: 'Supplier name is required' }, { status: 400 })
    }

    const supabase = supabaseForRequest(request)
    const { data, error } = await supabase
      .from('suppliers')
      .insert({
        name: body.name,
        phone: body.phone || null,
        email: body.email || null,
        address: body.address || null,
        gstin: body.gstin || null,
        bank_details: body.bankDetails || null,
        opening_balance: body.openingBalance ? Number(body.openingBalance) : 0,
      })
      .select()
      .single()
    if (error) throw error
    return NextResponse.json(toCamel(data), { status: 201 })
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 400 })
  }
}

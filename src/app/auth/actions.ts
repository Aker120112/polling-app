'use server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function signUpAction(formData: FormData) {
	const email = String(formData.get('email') || '')
	const password = String(formData.get('password') || '')
	if (!email || !password) return { ok: false as const, error: 'Missing credentials' }
	const supabase = createSupabaseServerClient()
	const { error } = await supabase.auth.signUp({ email, password })
	if (error) return { ok: false as const, error: error.message }
	redirect('/auth?status=check-email')
}

export async function signInAction(formData: FormData) {
	const email = String(formData.get('email') || '')
	const password = String(formData.get('password') || '')
	if (!email || !password) return { ok: false as const, error: 'Missing credentials' }
	const supabase = createSupabaseServerClient()
	const { error } = await supabase.auth.signInWithPassword({ email, password })
	if (error) return { ok: false as const, error: error.message }
	redirect('/polls')
}

export async function signOutAction() {
	const supabase = createSupabaseServerClient()
	await supabase.auth.signOut()
	redirect('/')
}



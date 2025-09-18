'use server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'

const optionSchema = z.object({ label: z.string().min(1).max(120) })
const createPollSchema = z.object({
	question: z.string().min(5).max(280),
	options: z.array(optionSchema).min(2).max(10),
	isPublic: z.boolean().default(true),
	allowMultiple: z.boolean().default(false),
	expiresAt: z.string().datetime().nullable().optional(),
})

export async function createPollAction(formData: FormData) {
	const question = String(formData.get('question') || '')
	const options = ([] as string[]).concat(
		String(formData.get('option1') || ''),
		String(formData.get('option2') || ''),
		String(formData.get('option3') || ''),
		String(formData.get('option4') || '')
	).filter(Boolean)

	const payload = {
		question,
		options: options.map(label => ({ label })),
		isPublic: true,
		allowMultiple: false,
		expiresAt: null,
	}
	const parsed = createPollSchema.safeParse(payload)
	if (!parsed.success) {
		return { ok: false as const, error: 'Invalid form data' }
	}

	const supabase = createSupabaseServerClient()
	const slug = randomUUID().slice(0, 8)
	const { data: poll, error } = await supabase
		.from('polls')
		.insert({ question: parsed.data.question, slug, is_public: parsed.data.isPublic, allow_multiple: parsed.data.allowMultiple })
		.select()
		.single()

	if (error || !poll) {
		return { ok: false as const, error: 'Failed to create poll' }
	}

	const optionRows = parsed.data.options.map((o, idx) => ({ poll_id: poll.id, label: o.label, position: idx }))
	const { error: optErr } = await supabase.from('poll_options').insert(optionRows)
	if (optErr) {
		return { ok: false as const, error: 'Failed to create options' }
	}

	return { ok: true as const, slug }
}



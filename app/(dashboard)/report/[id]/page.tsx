import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Analysis } from '@/types'
import { ReportClient } from './ReportClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    notFound()
  }

  const analysis = data as Analysis

  const { data: { user } } = await supabase.auth.getUser()
  const isAuthenticated = !!user

  return <ReportClient analysis={analysis} isAuthenticated={isAuthenticated} />
}

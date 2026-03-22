import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ggqoohqpaprnytlvhgzz.supabase.co'
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdncW9vaHFwYXBybnl0bHZoZ3p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxOTk1NDUsImV4cCI6MjA4OTc3NTU0NX0.lJaJgfg7IgfGiZCIaS6M0piW890SBLSyU8rtNrL8zqQ'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

export const generateSlug = (chapterName, branchId) => {
  const base = chapterName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return `${base}-${branchId}`
}

export async function saveArticle(data, id = null) {
  const slug = id ? data.slug : generateSlug(data.chapter || data.chapterName, data.branchId || data.branch?.toLowerCase().split(' ')[0])

  const payload = {
    title:            data.title,
    slug:             slug,
    branch_id:        data.branchId || data.branch?.toLowerCase().split(' ')[0],
    branch_name:      data.branchName || data.branch,
    subject_name:     data.subjectName || data.subject,
    chapter_name:     data.chapterName || data.chapter,
    chapter_number:   data.chapterNumber || data.chapterNum || 1,
    topic_name:       data.topicName || data.topic,
    blocks_json:      typeof data.blocks === 'string' ? data.blocks : JSON.stringify(data.blocks || []),
    meta_title:       data.metaTitle || data.title,
    meta_description: data.metaDescription || data.metaDesc || '',
    meta_keywords:    data.metaKeywords || '',
    cover_image_url:  data.coverImage || data.coverImageUrl || '',
    read_time:        data.readTime || 10,
    difficulty:       data.difficulty || 'Medium',
    status:           data.status || 'DRAFT',
  }

  if (id) {
    const { data: result, error } = await supabase
      .from('articles').update(payload).eq('id', id).select().single()
    if (error) throw error
    return result
  } else {
    const { data: result, error } = await supabase
      .from('articles').insert(payload).select().single()
    if (error) throw error
    return result
  }
}

export async function fetchArticles({ branchId, status, search, page = 0, size = 20 } = {}) {
  let query = supabase
    .from('articles')
    .select('id,title,slug,branch_id,branch_name,subject_name,chapter_name,chapter_number,topic_name,cover_image_url,status,updated_at', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range(page * size, (page + 1) * size - 1)

  if (branchId) query = query.eq('branch_id', branchId)
  if (status)   query = query.eq('status', status)
  if (search)   query = query.or(`title.ilike.%${search}%,subject_name.ilike.%${search}%`)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data || [], count: count || 0 }
}

export async function fetchArticleById(id) {
  const { data, error } = await supabase.from('articles').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function deleteArticle(id) {
  const { error } = await supabase.from('articles').delete().eq('id', id)
  if (error) throw error
}

// Aliases — ArticleEditor aur ArticleList ke liye
export const createArticle = (data) => saveArticle(data, null)
export const updateArticle = (id, data) => saveArticle(data, id)
export const getArticles   = fetchArticles

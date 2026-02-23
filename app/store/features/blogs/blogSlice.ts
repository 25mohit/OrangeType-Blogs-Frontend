import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

type BlogState = {
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
    lastCreatedId: string | null
}

export type CreateBlogPayload = {
    title: string
    shortDescription: string
    content: string
    // metaTitle: string
    // metaDescription: string
    // canonicalUrl: string
    // metaKeywords: string[]
    status: 'draft' | 'review'
    category: string
    featuredImage?: File | null
}

type CreateBlogResponse = {
    message?: string
    id?: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? ''
const CREATE_BLOG_URL = `${API_BASE}/api/blogs/create`

const parseErrorMessage = async (res: Response): Promise<string> => {
    try {
        const data = (await res.json()) as { message?: string }
        if (data?.message) return data.message
    } catch {
        // ignore JSON parse errors
    }
    return res.statusText || 'Something went wrong'
}

export const createBlog = createAsyncThunk<CreateBlogResponse, CreateBlogPayload>(
    'blogs/createBlog',
    async (payload, { rejectWithValue }) => {
        console.log('payload', payload)
        const formData = new FormData()
        formData.append('title', payload.title)
        formData.append('shortDescription', payload.shortDescription)
        formData.append('content', payload.content)
        // formData.append('metaTitle', payload.metaTitle)
        // formData.append('metaDescription', payload.metaDescription)
        // formData.append('canonicalUrl', payload.canonicalUrl)
        // formData.append('metaKeywords', JSON.stringify(payload.metaKeywords))
        formData.append('status', payload.status)
        formData.append('category', payload.category)
        if (payload.featuredImage) {
            formData.append('featuredImage', payload.featuredImage)
        }

        const token =
            typeof window !== 'undefined' ? localStorage.getItem('token') : null

        const res = await fetch(CREATE_BLOG_URL, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            body: formData,
        })

        if (!res.ok) {
            const message = await parseErrorMessage(res)
            return rejectWithValue(message)
        }

        return (await res.json()) as CreateBlogResponse
    }
)

const initialState: BlogState = {
    status: 'idle',
    error: null,
    lastCreatedId: null,
}

const blogSlice = createSlice({
    name: 'blogs',
    initialState,
    reducers: {
        clearBlogError: (state) => {
            state.error = null
        },
        resetBlogStatus: (state) => {
            state.status = 'idle'
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createBlog.pending, (state) => {
                state.status = 'loading'
                state.error = null
                state.lastCreatedId = null
            })
            .addCase(createBlog.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.lastCreatedId = action.payload?.id ?? null
            })
            .addCase(createBlog.rejected, (state, action) => {
                state.status = 'failed'
                state.error = (action.payload as string) ?? 'Failed to create blog'
            })
    },
})

export const { clearBlogError, resetBlogStatus } = blogSlice.actions
export default blogSlice.reducer

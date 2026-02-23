import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

type AuthUser = {
    message?: string
    id?: string
    name?: string
    email?: string
    mobile?: string
    avatarUrl?: string
    token?: string
}

type AuthState = {
    user: AuthUser | null
    token: string | null
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

type SignInPayload = {
    email: string
    password: string
}

type SignUpPayload = {
    name: string
    email: string
    mobile: string
    password: string
    confirmPassword: string
    profileImage?: File | null
}

type AuthResponse = {
    user?: AuthUser
    token?: string
    message?: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? ''
const SIGN_IN_URL = `${API_BASE}/api/auth/login`
const SIGN_UP_URL = `${API_BASE}/api/auth/register`

const parseErrorMessage = async (res: Response): Promise<string> => {
    try {
        const data = (await res.json()) as { message?: string }
        if (data?.message) return data.message
    } catch {
        // ignore JSON parse errors
    }
    return res.statusText || 'Something went wrong'
}

export const signIn = createAsyncThunk<AuthResponse, SignInPayload>(
    'auth/signIn',
    async (payload, { rejectWithValue }) => {
        const res = await fetch(SIGN_IN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        })

        if (!res.ok) {
            const message = await parseErrorMessage(res)
            return rejectWithValue(message)
        }

        return (await res.json()) as AuthResponse
    }
)

export const signUp = createAsyncThunk<AuthResponse, SignUpPayload>(
    'auth/signUp',
    async (payload, { rejectWithValue }) => {
        let res: Response

        if (payload.profileImage) {
            const formData = new FormData()
            formData.append('name', payload.name)
            formData.append('email', payload.email)
            formData.append('mobile', payload.mobile)
            formData.append('password', payload.password)
            formData.append('confirmPassword', payload.confirmPassword)
            formData.append('profileImage', payload.profileImage)

            res = await fetch(SIGN_UP_URL, {
                method: 'POST',
                body: formData,
            })
        } else {
            res = await fetch(SIGN_UP_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: payload.name,
                    email: payload.email,
                    mobile: payload.mobile,
                    password: payload.password,
                    confirmPassword: payload.confirmPassword,
                }),
            })
        }

        if (!res.ok) {
            const message = await parseErrorMessage(res)
            return rejectWithValue(message)
        }

        return (await res.json()) as AuthResponse
    }
)

const initialState: AuthState = {
    user: null,
    token: null,
    status: 'idle',
    error: null,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        signOut: (state) => {
            state.user = null
            state.token = null
            state.status = 'idle'
            state.error = null
        },
        clearAuthError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(signIn.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(signIn.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.user = action.payload ?? null
            })
            .addCase(signIn.rejected, (state, action) => {
                state.status = 'failed'
                state.error = (action.payload as string) ?? 'Login failed'
            })
            .addCase(signUp.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(signUp.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.user = action.payload as AuthUser ?? null
            })
            .addCase(signUp.rejected, (state, action) => {
                state.status = 'failed'
                state.error = (action.payload as string) ?? 'Sign up failed'
            })
    },
})

export const { signOut, clearAuthError } = authSlice.actions
export default authSlice.reducer

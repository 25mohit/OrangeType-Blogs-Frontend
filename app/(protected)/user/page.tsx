'use client'
import { useRouter } from 'next/navigation'

const page = () => {
    
    const router = useRouter()
    router.push('/user/profile')
    
    return (
        <div>page</div>
    )
}

export default page
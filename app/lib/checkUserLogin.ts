export const checkUserLogin = () => {
    const token = localStorage.getItem('token')
    if (!token) {
        return false
    }
    return true
}
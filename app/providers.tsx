'use client'

import { Provider } from 'react-redux'
import { store } from './store/store'
import { message } from 'antd'

type ProvidersProps = {
    children: React.ReactNode
}

const Providers = ({ children }: ProvidersProps) => {
    const [messageApi, contextHolder] = message.useMessage();

    return <Provider store={store}>{contextHolder}{children}</Provider>
}

export default Providers

import './LoadingScreen.scss'
import { useTranslation } from 'react-i18next'

export default function LoadingScreen() {
    const { t } = useTranslation()
    return (
        <div className='loading-page' role='status' aria-label={t('common.loading')}>
            <span className='loading-page__dot' />
            <span className='loading-page__dot' />
            <span className='loading-page__dot' />
        </div>
    )
}

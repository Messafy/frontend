import { useEffect } from 'react'
import PropTypes from 'prop-types'
import { IoClose, IoCheckmark } from 'react-icons/io5'

import TimedProgressBar from '../../atoms/TimedProgressBar/TimedProgressBar.jsx'
import './ToastNotification.scss'

const TOAST_DURATION = 5000

export default function ToastNotification({ title, icon: Icon = IoCheckmark, children, onClose }) {
    useEffect(() => {
        const timeoutId = window.setTimeout(onClose, TOAST_DURATION)
        return () => window.clearTimeout(timeoutId)
    }, [onClose])

    return (
        <section className='notification-toast' role='status' aria-live='polite'>
            <span className='notification-toast__icon' aria-hidden='true'>
                <Icon />
            </span>
            <div className='notification-toast__content'>
                <strong className='notification-toast__title'>{title}</strong>
                <p className='notification-toast__message'>{children}</p>
            </div>
            <button
                className='notification-toast__close'
                type='button'
                onClick={onClose}
                aria-label='Close notification'
            >
                <IoClose className='icon' aria-hidden='true' />
            </button>
            <TimedProgressBar duration={TOAST_DURATION} />
        </section>
    )
}

ToastNotification.propTypes = {
    title: PropTypes.string.isRequired,
    icon: PropTypes.elementType,
    children: PropTypes.node,
    onClose: PropTypes.func.isRequired,
}

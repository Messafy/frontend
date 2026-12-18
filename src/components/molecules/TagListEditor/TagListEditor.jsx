import { useId, useState } from 'react'
import PropTypes from 'prop-types'
import { LuCheck, LuCircleAlert, LuPlus, LuTag, LuX } from 'react-icons/lu'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import Popover from '../../atoms/Popover/Popover.jsx'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import RemovableTag from '../../atoms/RemovableTag/RemovableTag.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './TagListEditor.scss'
import { Trans, useTranslation } from 'react-i18next'

// Mirrors the backend Tag validation: letters, numbers, spaces, hyphens and underscores only.
const VALID_TAG_PATTERN = /^[\p{L}\p{M}\p{N} _-]+$/u

export default function TagListEditor({ tags, onAdd, onClose, onRemove, placement = 'above' }) {
    const [value, setValue] = useState('')
    const normalizedValue = value.trim()
    const isDuplicate = tags.some(tag => tag.toLocaleLowerCase() === normalizedValue.toLocaleLowerCase())
    const isValid = VALID_TAG_PATTERN.test(normalizedValue)
    const canAdd = Boolean(normalizedValue) && isValid && !isDuplicate
    const feedbackId = useId()
    const { t } = useTranslation()

    function handleSubmit(event) {
        event.preventDefault()

        if (!canAdd) {
            return
        }

        onAdd(normalizedValue)
        setValue('')
    }

    return (
        <Popover
            className='tag-editor'
            placement={placement === 'above' ? 'top' : 'bottom'}
            sheetOnMobile
            onClose={onClose}
            aria-label={t('tags.label')}
        >
            <form className='tag-editor__form' onSubmit={handleSubmit}>
                <div className='tag-editor__field'>
                    <TextInput
                        variant='transparent'
                        value={value}
                        placeholder={t('tags.placeholder')}
                        aria-label={t('tags.name')}
                        aria-describedby={normalizedValue && !canAdd ? feedbackId : undefined}
                        autoFocus
                        onChange={event => setValue(event.target.value)}
                    >
                        <UiIcon icon={LuTag} />
                    </TextInput>
                    <button className='tag-editor__close' type='button' aria-label={t('tags.close')} onClick={onClose}>
                        <kbd className='tag-editor__kbd'>esc</kbd>
                        <UiIcon icon={LuX} />
                    </button>
                </div>

                {normalizedValue && canAdd && (
                    <button className='tag-editor__create' type='submit'>
                        <span className='tag-editor__create-icon'>
                            <UiIcon icon={LuPlus} />
                        </span>
                        <StyledText as='span' size='small' color='secondary' className='tag-editor__create-label'>
                            <Trans
                                i18nKey='tags.create'
                                values={{ tag: normalizedValue }}
                                components={{ strong: <strong /> }}
                            />
                        </StyledText>
                        <kbd className='tag-editor__kbd'>↵</kbd>
                    </button>
                )}

                {normalizedValue && !canAdd && (
                    <p className='tag-editor__feedback' id={feedbackId} role='status'>
                        {isDuplicate ? (
                            <>
                                <UiIcon icon={LuCheck} className='tag-editor__feedback-icon' />
                                <span>
                                    <Trans
                                        i18nKey='tags.duplicate'
                                        values={{ tag: normalizedValue }}
                                        components={{ strong: <strong /> }}
                                    />
                                </span>
                            </>
                        ) : (
                            <>
                                <UiIcon
                                    icon={LuCircleAlert}
                                    className='tag-editor__feedback-icon tag-editor__feedback-icon--error'
                                />
                                <span>{t('tags.invalid')}</span>
                            </>
                        )}
                    </p>
                )}
            </form>

            {tags.length > 0 && (
                <section className='tag-editor__current' aria-labelledby={`${feedbackId}-current`}>
                    <h3 className='tag-editor__section-title' id={`${feedbackId}-current`}>
                        {t('tags.onThisNote')} <span className='tag-editor__count'>{tags.length}</span>
                    </h3>
                    <ul className='tag-editor__tags'>
                        {tags.map(tag => (
                            <li key={tag}>
                                <RemovableTag
                                    onRemove={() => onRemove(tag)}
                                    removeLabel={t('common.removeTag', { tag })}
                                >
                                    {tag}
                                </RemovableTag>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </Popover>
    )
}

TagListEditor.propTypes = {
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    onAdd: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired,
    onRemove: PropTypes.func.isRequired,
    placement: PropTypes.oneOf(['above', 'below']),
}

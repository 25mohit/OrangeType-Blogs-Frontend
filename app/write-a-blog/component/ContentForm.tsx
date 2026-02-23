'use client'
// src/Tiptap.tsx
import { useEditor, EditorContent, Editor, useEditorState } from '@tiptap/react'
import { FloatingMenu, BubbleMenu } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import { useState } from 'react'

import { Card, Button, Tooltip, Divider, Popover, Input } from 'antd'
import {
    FaBold,
    FaItalic,
    FaStrikethrough,
    FaCode,
    FaHighlighter,
    FaListUl,
    FaListOl,
    FaQuoteRight,
    FaLink,
    FaUndo,
    FaRedo,
} from 'react-icons/fa'

type ContentFormProps = {
    value?: string
    onChange?: (value: string) => void
}

const ContentForm = ({ value, onChange }: ContentFormProps) => {
    const editor = useEditor({
        extensions: [StarterKit, Highlight.configure({ multicolor: true })], // define your extension array
        content: value && value.trim().length > 0
            ? value
            : '<p>Enter your content here...</p>', // initial content
        editorProps: {
            attributes: {
                class: `prose max-w-none focus:outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6`
            }
        },
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange?.(editor.getHTML())
        },
    })

    return (
        <Card
            className="shadow-md rounded-xl overflow-hidden"
            bodyStyle={{ padding: 0 }}
        >
            {editor && <Toolbar editor={editor} />}
            <Divider style={{ margin: 0 }} />
            <div className="bg-white h-[550px] overflow-y-auto p-2">
                <EditorContent editor={editor} />
            </div>
        </Card>
    )
}

const Toolbar = ({ editor }: { editor: Editor }) => {
    const state = useEditorState({
        editor, selector: (ctx) => {
            return {
                isBold: ctx.editor.isActive('bold') ?? false,
                isItalic: ctx.editor.isActive('italic') ?? false,
                isStrike: ctx.editor.isActive('strike') ?? false,
                isCode: ctx.editor.isActive('code') ?? false,
                isHighlight: ctx.editor.isActive('highlight') ?? false,
                isBulletList: ctx.editor.isActive('bulletList') ?? false,
                isOrderedList: ctx.editor.isActive('orderedList') ?? false,
                isBlockquote: ctx.editor.isActive('blockquote') ?? false,
                isLink: ctx.editor.isActive('link') ?? false,
                canRedo: editor.can().redo(),
                canUndo: editor.can().undo(),
            }
        }

    })
    const buttonStyle = (active?: boolean) =>
        active ? { backgroundColor: '#1677ff', color: '#fff' } : {}

    return (
        <div className='p-2 flex flex-wrap gap-2 items-center'>

            <div className="flex gap-2">
                <Tooltip title="Bold">
                    <Button
                        icon={<FaBold />}
                        style={buttonStyle(state.isBold)}
                        onClick={() => editor.chain().focus().toggleBold().run()}
                    />
                </Tooltip>

                <Tooltip title="Italic">
                    <Button
                        icon={<FaItalic />}
                        style={buttonStyle(state.isItalic)}
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                    />
                </Tooltip>

                <Tooltip title="Strike">
                    <Button
                        icon={<FaStrikethrough />}
                        style={buttonStyle(state.isStrike)}
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                    />
                </Tooltip>

                <Tooltip title="Code">
                    <Button
                        icon={<FaCode />}
                        style={buttonStyle(state.isCode)}
                        onClick={() => editor.chain().focus().toggleCode().run()}
                    />
                </Tooltip>

                <Tooltip title="Highlight">
                    <Button
                        icon={<FaHighlighter />}
                        style={buttonStyle(state.isHighlight)}
                        onClick={() => editor.chain().focus().toggleHighlight().run()}
                    />
                </Tooltip>
            </div>

            <Divider type="vertical" />

            <div className="flex gap-2">
                <Tooltip title="Bullet List">
                    <Button
                        icon={<FaListUl />}
                        style={buttonStyle(state.isBulletList)}
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                    />
                </Tooltip>

                <Tooltip title="Ordered List">
                    <Button
                        icon={<FaListOl />}
                        style={buttonStyle(state.isOrderedList)}
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    />
                </Tooltip>

                <Tooltip title="Blockquote">
                    <Button
                        icon={<FaQuoteRight />}
                        style={buttonStyle(state.isBlockquote)}
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    />
                </Tooltip>

                <Divider type="vertical" />

                <LinkPopover editor={editor} />

                <Tooltip title="Undo">
                    <Button
                        icon={<FaUndo />}
                        onClick={() => editor.chain().focus().undo().run()}
                    />
                </Tooltip>

                <Tooltip title="Redo">
                    <Button
                        icon={<FaRedo />}
                        onClick={() => editor.chain().focus().redo().run()}
                    />
                </Tooltip>
            </div>
        </div>
    )
}

// const LinkComponent = ({ editor, children }: { editor: Editor, children: React.ReactNode }) => {
//     const [link, setLink] = useState('')
//     const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false)

//     const handleSetLink = () => {
//         if (link) {
//             editor.chain().focus().extendMarkRange('link').setLink({ href: link }).run()
//             // setLink('')
//             // setIsLinkPopoverOpen(false)
//         } else {
//             editor.chain().focus().extendMarkRange('link').unsetLink().run()
//         }
//     }
//     return (
//         <>
//             <button onClick={() => setIsLinkPopoverOpen(true)}>{children}</button>

//             {isLinkPopoverOpen ? (
//                 <div className='border border-gray-300 rounded-md p-2'>
//                     {/* <input type="text" placeholder="Enter link" value={link} onChange={(e) => setLink(e.target.value)} /> */}
//                     {/* <button onClick={handleSetLink}>Set Link</button> */}
//                     {/* {children} */}
//                     <div>
//                         <h3>Add Link</h3>
//                         <input onKeyDown={(e) => e.key === 'Enter' && handleSetLink()} type="text" value={link} onChange={(e) => setLink(e.target.value)} />
//                         <button onClick={handleSetLink}>Set Link</button>
//                     </div>
//                 </div>
//             ) : (null
//                 // <button onClick={() => setIsLinkPopoverOpen(true)}>{children}</button>
//             )}
//         </>
//     )
// }
const LinkPopover = ({ editor }: { editor: Editor }) => {
    const [url, setUrl] = useState('')

    const handleSetLink = () => {
        if (!url) {
            editor.chain().focus().unsetLink().run()
            return
        }

        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
        setUrl('')
    }
    const content = (
        <div className="flex gap-2">
            <Input
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onPressEnter={() => handleSetLink()}
            />
            <Button type="primary" onClick={handleSetLink}>
                Set
            </Button>
        </div>
    )


    return (
        <Popover content={content} trigger="click">
            <Tooltip title="Insert Link">
                <Button icon={<FaLink />} />
            </Tooltip>
        </Popover>
    )
}

export default ContentForm
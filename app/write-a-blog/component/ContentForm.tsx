'use client'
// src/Tiptap.tsx
import { useEditor, EditorContent, Editor, useEditorState } from '@tiptap/react'
import { FloatingMenu, BubbleMenu } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import { useState } from 'react'

const ContentForm = () => {
    const editor = useEditor({
        extensions: [StarterKit, Highlight.configure({ multicolor: true })], // define your extension array
        content: '<p>Hello World!</p>', // initial content
        editorProps: {
            attributes: {
                class: `prose max-w-none focus:outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6`
            }
        },
        immediatelyRender: false
    })

    return (
        <>
            {
                editor && (
                    <Toolbar editor={editor} />
                )
            }
            <EditorContent editor={editor} />
            {/* <FloatingMenu editor={editor}>This is the floating menu</FloatingMenu>
            <BubbleMenu editor={editor}>This is the bubble menu</BubbleMenu> */}
        </>
    )
}

const Toolbar = ({ editor }: { editor: Editor }) => {
    const editorState = useEditorState({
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
    return (
        <div>
            <button onClick={() => editor.chain().focus().toggleBold().run()}>Bold</button>
            <button onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</button>
            <button onClick={() => editor.chain().focus().toggleStrike().run()}>Strike</button>
            <button onClick={() => editor.chain().focus().toggleCode().run()}>Code</button>
            <button className='cursor-pointer bg-red-100 px-2' onClick={() => editor.chain().focus().toggleHighlight().run()}>Highlight</button>
            <button onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullet List</button>
            <button onClick={() => editor.chain().focus().toggleOrderedList().run()}>Ordered List</button>
            <button onClick={() => editor.chain().focus().toggleBlockquote().run()}>Blockquote</button>

            {
                editorState.isLink ? (
                    <button onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}>Remove Link</button>
                ) : (
                    <LinkComponent editor={editor}>
                        <button>Add New Link</button>
                    </LinkComponent>
                )
            }
            <button onClick={() => editor.chain().focus().undo().run()}>Undo</button>
            <button onClick={() => editor.chain().focus().redo().run()}>Redo</button>
        </div>
    )
}

const LinkComponent = ({ editor, children }: { editor: Editor, children: React.ReactNode }) => {
    const [link, setLink] = useState('')
    const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false)

    const handleSetLink = () => {
        if (link) {
            editor.chain().focus().extendMarkRange('link').setLink({ href: link }).run()
            // setLink('')
            // setIsLinkPopoverOpen(false)
        } else {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
        }
    }
    return (
        <>
            <button onClick={() => setIsLinkPopoverOpen(true)}>{children}</button>

            {isLinkPopoverOpen ? (
            <div className='border border-gray-300 rounded-md p-2'>
                {/* <input type="text" placeholder="Enter link" value={link} onChange={(e) => setLink(e.target.value)} /> */}
                {/* <button onClick={handleSetLink}>Set Link</button> */}
                {/* {children} */}
                <div>
                    <h3>Add Link</h3>
                    <input onKeyDown={(e) => e.key === 'Enter' && handleSetLink()} type="text" value={link} onChange={(e) => setLink(e.target.value)} />
                    <button onClick={handleSetLink}>Set Link</button>
                </div>
            </div>
            ) : ( null
            // <button onClick={() => setIsLinkPopoverOpen(true)}>{children}</button>
            ) }
        </>
    )
}

export default ContentForm
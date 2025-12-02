"use client";
import { RichTextEditor, Link } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import Highlight from '@tiptap/extension-highlight';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Superscript from '@tiptap/extension-superscript';
import SubScript from '@tiptap/extension-subscript';
import Image from '@tiptap/extension-image';
import { Button } from '@mantine/core';
import { ImagePlus } from 'lucide-react';
import React from 'react';


// const content ='<h1>how are you</h1>';

type compProps = {
    onReady: any,
    content?: string
}

function BlogInput({ onReady, content }: compProps) {
    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: true,
        extensions: [
            StarterKit.configure({ link: false }),
            Link,
            Superscript,
            SubScript,
            Highlight,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Image.configure({
                allowBase64: true,
            }),
        ],
        content: "",
    });

    React.useEffect(() => {
        if (editor) onReady(editor);
    }, [editor]);

    React.useEffect(() => {
        if (editor && content) {
            editor.commands.setContent(content);
        }
    }, [editor, content]);

    const uploadImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !editor) return;

        const reader = new FileReader();
        reader.onload = () => {
            const src = reader.result as string;

            // Option A: preferred safe approach — setNode('image', ...)
            editor
                .chain()
                .focus()
                .setImage({ src })
                .run();

            // Option B: try the direct command if available (uncomment if you prefer)
            // if (editor.commands.setImage) {
            //   editor.chain().focus().setImage({ src, alt: file.name }).run();
            // } else {
            //   // fallback
            //   editor.chain().focus().setNode('image', { src, alt: file.name }).run();
            // }
        };

        reader.readAsDataURL(file);
        // clear input (optional)
        event.currentTarget.value = "";
    };

    return (
        <RichTextEditor editor={editor}>
            <RichTextEditor.Toolbar sticky stickyOffset="var(--docs-header-height)">
                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Bold />
                    <RichTextEditor.Italic />
                    <RichTextEditor.Underline />
                    <RichTextEditor.Strikethrough />
                    <RichTextEditor.ClearFormatting />
                    <RichTextEditor.Highlight />
                    <RichTextEditor.Code />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.H1 />
                    <RichTextEditor.H2 />
                    <RichTextEditor.H3 />
                    <RichTextEditor.H4 />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Blockquote />
                    <RichTextEditor.Hr />
                    <RichTextEditor.BulletList />
                    <RichTextEditor.OrderedList />
                    <RichTextEditor.Subscript />
                    <RichTextEditor.Superscript />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Link />
                    <RichTextEditor.Unlink />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.AlignLeft />
                    <RichTextEditor.AlignCenter />
                    <RichTextEditor.AlignJustify />
                    <RichTextEditor.AlignRight />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                    <RichTextEditor.Undo />
                    <RichTextEditor.Redo />
                    <Button component="label"
                        unstyled
                        color="transparent" variant="filled"
                        size="xs" className='bg-transparent border border-gray-300 px-2 py-[3px] rounded-md cursor-pointer ml-2'>
                        <ImagePlus strokeWidth={1} size={17} className='text-black' />
                        <input type="file" accept="image/*" hidden onChange={uploadImage} />
                    </Button>
                </RichTextEditor.ControlsGroup>
            </RichTextEditor.Toolbar>




            <RichTextEditor.Content />
        </RichTextEditor>
    );
}

export default BlogInput
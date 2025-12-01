import React from 'react';
import BlogInput from './blog-input';
import { TextInput, Textarea, Checkbox, MultiSelect, Button } from '@mantine/core';
import apiClient from '@/lib/apiClient';
import { useMutation } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';


interface SS {
    loading: boolean,
    error: any,
    title: string,
    slug: string,
    subtitle: string,
    excerpt: string,
    content: string,
    tags: string[],
    isPublished: boolean,
    isActive: boolean,
    isArchived: boolean
}


const BlogCreation = ({ id, blog }: { id?: string, blog?: any }) => {
    const router = useRouter();
    const [editor, setEditor] = React.useState<any>(null);
    const [state, setState] = React.useState<SS>({
        loading: false,
        error: null,
        title: "",
        slug: "",
        subtitle: "",
        excerpt: "",
        content: "",
        tags: [],
        isPublished: true,
        isActive: true,
        isArchived: false

    });

    const _setState = (data: Partial<SS>) => {
        setState((prevState) => ({
            ...prevState,
            ...data,
        }));
    }

    const { mutate, isPending } = useMutation({
        mutationFn: async (payload: any) => {
            id && await apiClient.patch<any>(
                `/blog/${id}`,
                payload
            );

            !id && await apiClient.post<any>(
                `/blog`,
                payload
            );
        },
        onSuccess: () => {
            notifications.show({
                title: "Blog",
                message: "Blog created successfully",
                color: "green"
            });
            router.push("/dashboard/transactions");
        },
        onError: (error: any) => {
            const message =
                error?.response?.data?.message ??
                error?.message ??
                "Unable to sign in. Please check your credentials.";
            notifications.show({
                title: "Blog Creation failed",
                message,
                color: "red"
            });
        }
    });

    const canSend = React.useMemo(() => {
        const { title, content, excerpt } = state
        return title != "" || content != "" || excerpt != ""
    }, [state])

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '') // remove special chars
            .replace(/\s+/g, '-')         // replace spaces with hyphens
            .replace(/-+/g, '-')          // replace multiple hyphens with one
    }

    const createBlog = () => {
        const { loading, error, ...rest } = state;
        let payload = {
            ...rest,
            slug: generateSlug(state.title),
            content: editor?.getHTML()
        }
        mutate(payload)
    }

    return (
        <div>
            <div className='w-full mb-3'>
                <TextInput
                    label="Title"
                    placeholder="Enter Title..."
                    value={state.title}
                    onChange={(event) => {
                        _setState({ title: event.currentTarget.value });
                    }}
                    className="w-full"
                />
            </div>

            <div className='w-full mb-3'>
                <TextInput
                    label="Sub Title"
                    placeholder="Enter Sub-Title..."
                    value={state.subtitle}
                    onChange={(event) => {
                        _setState({ subtitle: event.currentTarget.value });
                    }}
                    className="w-full"
                />
            </div>

            <div className='w-full mb-3'>
                <Textarea
                    label="Excerpt"
                    placeholder="Enter excerpt..."
                    value={state.excerpt}
                    onChange={(event) => {
                        _setState({ excerpt: event.currentTarget.value });
                    }}
                    className="w-full"
                />
            </div>
            <div className='w-full mb-4'>
                <MultiSelect
                    value={state.tags}
                    label="Tags"
                    onChange={(event) => {
                        _setState({ tags: event });
                    }}
                    clearable
                    searchable
                    placeholder="Pick Tags"
                    data={['Uk student', 'Partners']}
                />
            </div>

            <div className='flex items-center gap-4 my-4 mb-7'>
                <div> <Checkbox
                    checked={state.isPublished}
                    onChange={(e) => {
                        _setState({ isPublished: e.target?.checked });
                    }}
                    label="Is Published"
                />
                </div>
                <div> <Checkbox
                    checked={state.isActive}
                    label="Is Active"
                    onChange={(e) => {
                        _setState({ isActive: e.target?.checked });
                    }}
                />
                </div>
                <div> <Checkbox
                    checked={state.isArchived}
                    label="Is Archived"
                    onChange={(e) => {
                        _setState({ isArchived: e.target?.checked });
                    }}
                />
                </div>
            </div>

            <p className='text-sm font-[500]'>Blog Content</p>
            <BlogInput onReady={setEditor} />

            <div className='flex justify-end mt-4'>
                <Button
                    disabled={!canSend}
                    onClick={() => createBlog()}
                    loading={isPending}
                >
                    Create Blog
                </Button>
            </div>
        </div>
    );
};

export default BlogCreation;
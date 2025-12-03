import React from 'react';
import BlogInput from './blog-input';
import { TextInput, Textarea, Checkbox, MultiSelect, Button, FileInput } from '@mantine/core';
import apiClient from '@/lib/apiClient';
import { useMutation } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { ArrowRightFromLine } from 'lucide-react';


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
    isArchived: boolean,
    thumbnailUrl: string;
    position: string[]
}


const BlogCreation = ({ id, blog }: { id?: string, blog?: any }) => {
    const router = useRouter();
    const [editor, setEditor] = React.useState<any>(null);
    const [file, setFile] = React.useState<any>(null);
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
        isArchived: false,
        thumbnailUrl: "",
        position: []

    });

    const _setState = (data: Partial<SS>) => {
        setState((prevState) => ({
            ...prevState,
            ...data,
        }));
    }


    React.useEffect(() => {
        if (!blog) return;
        _setState({
            title: blog?.title,
            slug: "",
            subtitle: blog?.subtitle,
            excerpt: blog?.excerpt,
            content: blog?.content,
            tags: blog?.tags,
            isPublished: blog?.isPublished,
            isActive: blog?.isActive,
            isArchived: blog?.isArchived,
            thumbnailUrl: blog?.thumbnailUrl,
            position: blog?.positions
        })
        console.log(blog)
    }, [blog])

    const { mutate: imageUpload, isPending: isPendingIUpload } = useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", 'blog');

            const { data } = await apiClient.post(`/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            return data;
        },

        onSuccess: (data) => {
            const { loading, error, ...rest } = state;
            let payload = {
                ...rest,
                slug: generateSlug(state.title),
                content: editor?.getHTML(),
                thumbnailUrl: data?.url
            }
            mutate(payload)
        },

        onError: (error: any) => {
            const message =
                error?.response?.data?.message ??
                error?.message ??
                "Unable to upload image.";

            notifications.show({
                title: "Upload failed",
                message,
                color: "red"
            });
        }
    });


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
        const { title, content, excerpt, thumbnailUrl } = state
        return title != "" || content != "" || excerpt != ""
    }, [state])

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
    }

    const createBlog = () => {
        imageUpload(file) as any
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
                <FileInput
                    label="Blog Image"
                    placeholder="Select Image"
                    onChange={(file) => setFile(file)}
                />
                <div className='flex items-center'>
                    {
                        file && <div className='flex items-center gap-4'>
                            <img src={URL.createObjectURL(file)} className='w-[200px] h-[100px] object-cover mt-3 rounded-md ' /> <ArrowRightFromLine />
                        </div>
                    }
                    {state.thumbnailUrl && <div > <img src={state.thumbnailUrl} className='w-[200px] h-[100px] object-cover ml-3 rounded-md mt-3' /> </div>}
                </div>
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

            <div className='w-full mb-4'>
                <MultiSelect
                    value={state.positions}
                    label="Position"
                    onChange={(event) => {
                        _setState({ positions: event });
                    }}
                    clearable
                    searchable
                    placeholder="Pick positions"
                    data={[
                        'Writer',
                        'Editor',
                        'Content Strategist',
                        'SEO Specialist',
                        'Marketing Manager',
                        'Creative Director',
                        'Founder & CEO'
                    ]}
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
            <BlogInput onReady={setEditor} content={state.content} />

            <div className='flex justify-end mt-4'>
                <Button
                    disabled={!canSend}
                    onClick={() => createBlog()}
                    loading={isPending || isPendingIUpload}
                >
                    {blog?._id ? "Edit Blog" : "Create Blog"}
                </Button>
            </div>
        </div>
    );
};

export default BlogCreation;
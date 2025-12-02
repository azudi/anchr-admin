"use client"
import apiClient from '@/lib/apiClient';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import moment from 'moment';
import { PaginationControls } from '@/components/PaginationControls';


const PAGE_SIZE = 20;

const Waitlist = () => {
    const [page, setPage] = React.useState(1);

    const paginationParams = React.useMemo(
        () => ({
            skip: (page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
        }),
        [page]
    );

    const { data, isLoading, isFetching } = useQuery<any>({
        queryKey: ["waitlist", paginationParams],
        queryFn: async () => {
            const response = await apiClient.get<any>("/waitlist", {
                params: paginationParams
            });
            return response.data;
        }
    });

    console.log(data?.data)


    return (
        <div>
            <h2 className='font-[600] text-lg mb-3 rounded-sm py-1 px-3'>Waitlist</h2>
            <div>
                {
                    (data?.data || []).map((item: any, index: number) => {
                        return (
                            <div className='flex justify-between flex-wrap border border-gray-200 rounded-md px-4 py-3 mb-3' key={index + 'waitlist'}>
                                <p className='w-full sm:w-[48%] mb-2'>
                                    <b className='w-full block font-[500]'>Email</b>
                                    <span className='font-[300] text-sm'>{item?.email || ""}</span>
                                </p>

                                <p className='w-full sm:w-[48%] mb-2'>
                                    <b className='w-full block font-[500]'>Type</b>
                                    <span className='font-[300] text-sm'>{item?.role || ""}</span>
                                </p>

                                <p className='w-full sm:w-[48%] mb-3'>
                                    <b className='w-full block font-[500]'>Date</b>
                                    <span className='font-[300] text-sm'>{moment(item?.createdAt).format("Do MMM, YYYY") || ""}</span>
                                </p>
                            </div>
                        )
                    })
                }
            </div>
            <PaginationControls
                page={page}
                totalPages={data?.totalPages ?? 0}
                isLoading={isFetching}
                onPageChange={setPage}
            />
        </div>
    );
};

export default Waitlist;
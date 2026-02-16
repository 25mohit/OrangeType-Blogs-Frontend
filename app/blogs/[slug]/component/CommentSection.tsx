import moment from 'moment'
import React from 'react'
import { FaFacebook, FaInstagram, FaLinkedin, FaTwitter, FaUser } from 'react-icons/fa'

const CommentSection = () => {
    const comments = [
        {
            id: 1,
            name: 'John Doe',
            email: 'john.doe@example.com',
            comment: 'This is a comment for the blog post by John Doe on 2026-01-01 at 12:00 PM',
            date: '2026-01-01'
        },
        {
            id: 2,
            name: 'Jane Doe',
            email: 'jane.doe@example.com',
            comment: 'This is a comment for the blog post by Jane Doe on 2026-01-01 at 12:00 PM',
            date: '2026-01-01'
        },
        {
            id: 3,
            name: 'Jim Doe',
            email: 'jim.doe@example.com',
            comment: 'This is a comment for the blog post by Jim Doe on 2026-01-01 at 12:00 PM',
            date: '2026-01-01'
        }
    ]
    return (
        <section className='bg-white p-4 rounded-lg'>
            <h3 className='text-xl font-bold text-heading mb-4'>3 Comments</h3>
            <div className='flex gap-4'>
                <div className='w-3/4'>
                    <div>
                        {
                            comments.map((comment) => (
                                <div className='mb-4 border-b border-gray-200 pb-3 last:border-b-0 last:pb-0' key={comment.id}>
                                    <div className='flex items-center gap-2'>
                                        <FaUser className='text-primary' />
                                        <h4 className='font-semibold '>{comment.name}</h4> -
                                        <span className='text-xs'>{moment(comment.date).format('DD MMM YYYY')}</span>
                                    </div>
                                    <p className='ml-6 text-sm'>{comment.comment}</p>

                                </div>
                            ))
                        }
                    </div>
                    <div>
                        <textarea className='w-full min-h-20 max-h-50 focus:outline-none p-2 border border-gray-200 rounded-lg' placeholder='Add a comment' />
                        <button className='bg-primary text-xs cursor-pointer text-white px-2 py-1 rounded-lg'>Add Comment</button>
                    </div>
                </div>
                <div className='w-1/4'>
                    <div className='flex items-center gap-4'>
                        <FaLinkedin className='text-2xl cursor-pointer hover:text-primary' />
                        <FaFacebook className='text-2xl cursor-pointer hover:text-primary' />
                        <FaTwitter className='text-2xl cursor-pointer hover:text-primary' />
                        <FaInstagram className='text-2xl cursor-pointer hover:text-primary' />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CommentSection
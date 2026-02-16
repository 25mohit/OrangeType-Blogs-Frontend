import Image from "next/image";
import { FaSearch } from "react-icons/fa";

export default function Home() {
  return (
    <div>

      {/* Hero */}
      <section className="max-w-3xl mx-auto py-20 px-4 flex flex-col gap-4 items-center justify-center">
        <h1 className="text-4xl font-bold text-center">Explore our Latest Blogs</h1>
        <p>Read, Learn, and Get Inspired by Our Community of Writers</p>
        <div className="border flex border-gray-200 w-full rounded-lg">
          <input type="text" placeholder="Search for a blog.." className="w-full p-2 rounded-lg" />
          <button className="bg-primary text-white px-4 py-2 rounded-lg"><FaSearch className="text-white" /></button>

        </div>
      </section>
      {/* Blogs */}
      <section className="bg-white max-w-7xl mx-auto rounded-lg p-4 shadow-sm">asd</section>
    </div>
  );
}

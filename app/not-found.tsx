import Link from "next/link";
export default function NotFound() {
  return <main className="center"><h1>Page not found</h1><p>The page may have moved, or you may not have access to it.</p><p><Link className="btn" href="/">Go to the home page</Link></p></main>;
}

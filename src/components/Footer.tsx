export function Footer({children}: {children?: React.ReactNode}) {
  return <footer>
    <span>Pakistan　·　GMT+5</span>
    {children}
    <span>© {new Date().getFullYear()} Saad Ali</span>
  </footer>
}

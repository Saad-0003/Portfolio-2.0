export function Footer({ children }: { children?: React.ReactNode }) {
  return (
    <footer>
      <span>Pakistan　·　GMT+5</span>
      {children}
      <span>
        ©{" "}
        {new Intl.DateTimeFormat("en", { timeZone: "Asia/Karachi", year: "numeric" }).format(
          new Date(),
        )}{" "}
        Saad Ali
      </span>
    </footer>
  )
}

// The foot of the list and of a recipe: who made the book, and where the photos come from. The `children` are a line
// before that.

export function PageFoot({ children }) {
  return (
    <footer className="page-foot">
      {children}
      <p>
        Made by <a href="https://alp.isik.no">Alp Işık</a>, a barista and developer.
      </p>
      <p>The photos are AI-generated.</p>
    </footer>
  )
}

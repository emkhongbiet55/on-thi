interface Props {
  images: string[];
}

export default function ImageViewer({ images }: Props) {
  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-4">
      {images.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`Trang ${i + 1}`}
          loading={i < 2 ? 'eager' : 'lazy'}
          decoding="async"
          className="w-full rounded-xl bg-white shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7),0_0_0_1px_var(--line)]"
        />
      ))}
    </div>
  );
}

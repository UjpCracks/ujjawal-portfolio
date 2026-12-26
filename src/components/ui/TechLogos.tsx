export interface TechStackItem {
  id: string;
  name: string;
  src: string;
}

export const HERO_TECH_STACK: TechStackItem[] = [
  { id: 'python', name: 'Python', src: '/images/tech/python.svg' },
  { id: 'cplusplus', name: 'C++', src: '/images/tech/cplusplus.svg' },
  { id: 'pytorch', name: 'PyTorch', src: '/images/tech/pytorch.svg' },
  { id: 'tensorflow', name: 'TensorFlow', src: '/images/tech/tensorflow.svg' },
  { id: 'scikitlearn', name: 'Scikit-learn', src: '/images/tech/scikitlearn.svg' },
  { id: 'huggingface', name: 'Hugging Face / Transformers', src: '/images/tech/huggingface.svg' },
  { id: 'fastapi', name: 'FastAPI', src: '/images/tech/fastapi.svg' },
  { id: 'postgresql', name: 'PostgreSQL', src: '/images/tech/postgresql.svg' },
];

export function TechLogo({
  item,
  className = 'h-8 w-8',
}: {
  item: TechStackItem;
  className?: string;
}) {
  return (
    <img
      src={item.src}
      alt={item.name}
      title={item.name}
      className={`${className} object-contain select-none`}
      draggable={false}
    />
  );
}

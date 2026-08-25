export type SectionId = 'home' | 'photography' | 'architecture' | 'contact' | 'portraits' | 'photoseries';

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  category: 'photography' | 'architecture';
  subCategory?: string;
}

export interface Quote {
  text: string;
  author: string;
}

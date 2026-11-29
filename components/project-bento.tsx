'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '@/lib/projects';
import { projectScreens } from '@/lib/project-screens';
import { portfolioCopy, projectCopy, type Language } from '@/lib/portfolio-content';
import { TechnologyIcon } from '@/components/technology-icon';
import { ProjectRouteLink } from '@/components/motion/project-route-link';

export function ProjectBento({ language }: { language: Language }) {
  return <div className="project-bento">{projects.map((project, index) => <BentoCard project={project} index={index} language={language} key={project.slug} />)}</div>;
}

function BentoCard({ project, index, language }: { project: Project; index: number; language: Language }) {
    const [selected, setSelected] = useState(0);
    const copy = portfolioCopy[language];
    const content = projectCopy[project.slug][language];
    const images = projectScreens[project.slug as keyof typeof projectScreens];
    return <article className="scrapbook-project" id={`project-${project.slug}`}>
      <div className="bento-project-top"><span>0{index + 1} / {project.status}</span><span aria-hidden="true">↗</span></div>
      <div className="showcase-visual"><ProjectRouteLink className="showcase-cover-link" slug={project.slug} href={`/projects/${project.slug}?lang=${language}`} aria-label={`${copy.caseStudy}: ${project.name}`} />{images.map((image, n) => <div key={image.src} className="bento-image" data-active-image={selected === n} hidden={selected !== n} aria-hidden={selected !== n}><Image unoptimized src={image.src} alt={image.alt[language]} width={1800} height={1200} loading="lazy" /></div>)}
      {images.length > 1 && <div className="bento-screens">{images.map((image, n) => <button key={image.src} type="button" data-screen={n} aria-pressed={selected === n} aria-label={image.alt[language]} onClick={() => setSelected(n)}>{n + 1}</button>)}</div>}</div>
      <div className="bento-project-copy"><p className="section-kicker">{content.label.slice(5)}</p><h3><ProjectRouteLink slug={project.slug} href={`/projects/${project.slug}?lang=${language}`}>{project.name}</ProjectRouteLink></h3><p>{content.summary}</p><ul className="bento-tags">{project.technologies.map((tech) => <li key={tech}><TechnologyIcon name={tech} />{tech}</li>)}</ul><div className="bento-project-links"><ProjectRouteLink slug={project.slug} href={`/projects/${project.slug}?lang=${language}`}>{copy.caseStudy} <ArrowUpRight size={15} /></ProjectRouteLink>{project.links.map((link) => <a key={link.kind} href={link.url} target="_blank" rel="noreferrer">{link.kind === 'live' ? copy.liveDemo : copy.sourceCode} ↗</a>)}</div><ProjectRouteLink className="bento-explore" slug={project.slug} href={`/projects/${project.slug}?lang=${language}`}>{language === 'de' ? 'Projekt öffnen' : 'Explore project'} ↗</ProjectRouteLink></div>
    </article>;
}

'use client'

import { useState, useEffect, useRef } from 'react'
import {
    motion,
    AnimatePresence,
    useMotionValue,
    useSpring,
    useMotionTemplate,
} from 'framer-motion'
import Image from 'next/image'
import DeviceFrame from '@/components/ui/DeviceFrame'

interface Project {
    id: string
    title: string
    description: string
    techStack: string[]
    githubLink: string | null
    liveLink: string | null
    imageUrl: string | null
    projectType?: string | null
    featured?: boolean
    impactUsers?: string | null
    impactUptime?: string | null
    impactScore?: string | null
    impactStars?: string | null
}

function getBentoSpan(index: number, total: number): string {
    if (total === 1) return 'md:col-span-12'
    if (total % 2 === 1 && index === total - 1) return 'md:col-span-12'
    // Alternating asymmetric 7/5 and 5/7 bento rows on desktop
    const row = Math.floor(index / 2)
    const isFirstInRow = index % 2 === 0
    if (row % 2 === 0) {
        return isFirstInRow ? 'md:col-span-7' : 'md:col-span-5'
    }
    return isFirstInRow ? 'md:col-span-5' : 'md:col-span-7'
}

export default function StickyProjects({ projects }: { projects: Project[] }) {
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const selectedProject = projects.find((p) => p.id === selectedId) ?? null

    useEffect(() => {
        if (!selectedId) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelectedId(null)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [selectedId])

    if (!projects || projects.length === 0) return null

    return (
        <div className="w-full relative z-10 py-8 md:py-12">
            {/* Section Header */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45 }}
                className="flex items-center gap-4 mb-10"
            >
                <h2 className="text-xl md:text-2xl font-mono font-bold text-white uppercase tracking-widest">
                    <span className="text-neon">01.</span> Deployed_Systems
                </h2>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-neon/50 to-transparent" />
                <span className="hidden sm:inline-block text-[10px] font-mono text-neon/70 uppercase tracking-widest">
                    [{projects.length}_NODES_ONLINE]
                </span>
            </motion.div>

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {projects.map((project, index) => (
                    <BentoProjectCard
                        key={project.id}
                        project={project}
                        index={index}
                        spanClass={getBentoSpan(index, projects.length)}
                        onSelect={() => setSelectedId(project.id)}
                    />
                ))}
            </div>

            {/* Expanded LayoutId Modal */}
            <AnimatePresence>
                {selectedProject && (
                    <ExpandedProjectModal
                        project={selectedProject}
                        onClose={() => setSelectedId(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}

function BentoProjectCard({
    project,
    index,
    spanClass,
    onSelect,
}: {
    project: Project
    index: number
    spanClass: string
    onSelect: () => void
}) {
    const cardRef = useRef<HTMLDivElement>(null)

    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)
    const rawRotateX = useMotionValue(0)
    const rawRotateY = useMotionValue(0)

    const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 })
    const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 })

    const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(var(--theme-neon-rgb), 0.14), transparent 75%)`

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        mouseX.set(x)
        mouseY.set(y)

        const normX = (x / rect.width - 0.5) * 2
        const normY = (y / rect.height - 0.5) * 2
        rawRotateX.set(-normY * 4)
        rawRotateY.set(normX * 4)
    }

    const handleMouseLeave = () => {
        rawRotateX.set(0)
        rawRotateY.set(0)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.32) }}
            className={`${spanClass}`}
            style={{ perspective: '1200px' }}
        >
            <motion.div
                ref={cardRef}
                layoutId={`project-card-${project.id}`}
                onClick={onSelect}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                }}
                whileTap={{ scale: 0.99 }}
                className="group relative h-full flex flex-col justify-between rounded-lg border border-neon/25 bg-[#060913]/90 backdrop-blur-md overflow-hidden cursor-pointer transition-colors duration-300 hover:border-neon/60 hover:shadow-[0_0_30px_rgba(var(--theme-neon-rgb),0.12)]"
            >
                {/* Cursor-following neon spotlight */}
                <motion.div
                    aria-hidden="true"
                    style={{ background: spotlight }}
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                />

                {/* Top Terminal Bar */}
                <div className="relative z-20 flex items-center justify-between px-4 py-2.5 bg-black/75 border-b border-neon/20 font-mono">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-neon/70 group-hover:bg-neon transition-colors" />
                        <span className="text-[10px] text-neon/70 font-semibold tracking-widest uppercase">
                            SYS_0{index + 1} {'//'} {project.title.substring(0, 12).toLowerCase()}
                        </span>
                    </div>
                    <span className="text-[10px] text-slate-400 group-hover:text-neon transition-colors tracking-widest uppercase">
                        [ EXPAND ]
                    </span>
                </div>

                {/* Preview Image */}
                <div className="relative w-full aspect-video overflow-hidden bg-black/60">
                    <DeviceFrame type={project.projectType}>
                        {project.imageUrl ? (
                            <>
                                <Image
                                    src={project.imageUrl}
                                    alt={project.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    loading="lazy"
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-neon/10 mix-blend-overlay pointer-events-none" />
                            </>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <span className="text-neon/50 font-mono text-xs tracking-widest">
                                    [ NO_IMAGE_DATA ]
                                </span>
                            </div>
                        )}
                    </DeviceFrame>
                </div>

                {/* Card Body */}
                <div className="relative z-20 p-5 flex-1 flex flex-col justify-between font-mono">
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white tracking-tight uppercase mb-2 group-hover:text-neon transition-colors">
                            {project.title}
                        </h3>
                        <p className="text-slate-300 text-xs md:text-sm leading-relaxed line-clamp-2 mb-4 border-l-2 border-neon/40 pl-3">
                            {project.description}
                        </p>

                        <ImpactBadges project={project} compact />

                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {project.techStack.slice(0, 5).map((tech) => (
                                <span
                                    key={tech}
                                    className="bg-neon/5 border border-neon/25 text-neon text-[10px] px-2 py-0.5 uppercase tracking-widest"
                                >
                                    {tech}
                                </span>
                            ))}
                            {project.techStack.length > 5 && (
                                <span className="text-[10px] text-slate-400 px-1.5 py-0.5">
                                    +{project.techStack.length - 5}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Direct Action Links */}
                    <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-neon/10 text-[10px] font-bold uppercase tracking-widest"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex flex-wrap gap-2">
                            {project.liveLink && (
                                <a
                                    href={project.liveLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 bg-neon/10 border border-neon/40 text-neon hover:bg-neon/20 hover:text-white transition-colors"
                                >
                                    [ LIVE_DEMO ]
                                </a>
                            )}
                            {project.githubLink && (
                                <a
                                    href={project.githubLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 bg-slate-800/60 border border-slate-700 text-slate-300 hover:border-white/40 hover:text-white transition-colors"
                                >
                                    [ SRC_CODE ]
                                </a>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={onSelect}
                            className="text-neon/70 hover:text-neon transition-colors cursor-pointer"
                        >
                            INSPECT &rarr;
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}

function ExpandedProjectModal({
    project,
    onClose,
}: {
    project: Project
    onClose: () => void
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 md:p-8 overflow-y-auto"
        >
            <motion.div
                layoutId={`project-card-${project.id}`}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl rounded-lg border border-neon/50 bg-[#060913] shadow-[0_0_60px_rgba(var(--theme-neon-rgb),0.2)] overflow-hidden font-mono my-auto"
            >
                {/* Modal Top Bar */}
                <div className="flex items-center justify-between px-5 py-3 bg-black/85 border-b border-neon/25">
                    <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-neon animate-pulse" />
                        <span className="text-xs text-neon font-semibold tracking-widest uppercase">
                            SYSTEM_INSPECTOR {'//'} {project.title}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-xs text-slate-300 hover:text-neon border border-slate-700 hover:border-neon/50 px-2.5 py-1 transition-colors cursor-pointer uppercase tracking-widest"
                    >
                        [ ESC / CLOSE ]
                    </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
                    <div className="relative w-full aspect-video rounded-md overflow-hidden border border-neon/30 bg-black/60">
                        <DeviceFrame type={project.projectType}>
                            {project.imageUrl ? (
                                <>
                                    <Image
                                        src={project.imageUrl}
                                        alt={project.title}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-neon/10 mix-blend-overlay pointer-events-none" />
                                </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-neon/50 text-xs tracking-widest">
                                        [ NO_IMAGE_DATA ]
                                    </span>
                                </div>
                            )}
                        </DeviceFrame>
                    </div>

                    <div className="flex flex-col">
                        <span className="text-neon text-xs font-bold tracking-widest uppercase mb-1">
                            &gt; PROJECT_IDENTIFIER
                        </span>
                        <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight mb-3 glow-text">
                            {project.title}
                            <span className="ml-2 animate-pulse text-neon">_</span>
                        </h3>

                        <p className="text-slate-300 text-xs md:text-sm leading-relaxed mb-4 border-l-2 border-neon/50 pl-3 bg-gradient-to-r from-neon/5 to-transparent py-2 max-h-[28vh] overflow-y-auto custom-scrollbar">
                            {project.description}
                        </p>

                        <ImpactBadges project={project} />

                        <div className="mb-5">
                            <span className="text-slate-500 text-[10px] font-bold tracking-widest uppercase mb-2 block">
                                TARGET_ARCHITECTURE
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {project.techStack.map((tech) => (
                                    <span
                                        key={tech}
                                        className="bg-neon/5 border border-neon/30 text-neon text-xs px-2.5 py-1 uppercase tracking-widest"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs font-bold uppercase tracking-widest">
                            {project.liveLink && (
                                <a
                                    href={project.liveLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-5 py-2.5 bg-neon/15 border border-neon/60 text-neon hover:bg-neon/25 hover:text-white transition-all"
                                >
                                    [ LIVE_DEMO ]
                                </a>
                            )}
                            {project.githubLink && (
                                <a
                                    href={project.githubLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-5 py-2.5 bg-slate-800/60 border border-slate-700 text-slate-300 hover:border-white/50 hover:text-white transition-all"
                                >
                                    [ SRC_CODE ]
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}

function ImpactBadges({ project, compact = false }: { project: Project; compact?: boolean }) {
    if (!project.impactUsers && !project.impactUptime && !project.impactScore && !project.impactStars) {
        return null
    }
    const sizeClass = compact ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2.5 py-1'
    return (
        <div className="flex flex-wrap gap-1.5 mb-3 font-mono">
            {project.impactUsers && (
                <span className={`${sizeClass} border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 uppercase tracking-widest`}>
                    USERS: {project.impactUsers}
                </span>
            )}
            {project.impactUptime && (
                <span className={`${sizeClass} border border-neon/30 bg-neon/5 text-neon uppercase tracking-widest`}>
                    UPTIME: {project.impactUptime}
                </span>
            )}
            {project.impactScore && (
                <span className={`${sizeClass} border border-violet-500/30 bg-violet-500/5 text-violet-400 uppercase tracking-widest`}>
                    SCORE: {project.impactScore}
                </span>
            )}
            {project.impactStars && (
                <span className={`${sizeClass} border border-amber-500/30 bg-amber-500/5 text-amber-400 uppercase tracking-widest`}>
                    STARS: {project.impactStars}
                </span>
            )}
        </div>
    )
}

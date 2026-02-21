'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiCopy, FiCheck, FiChevronLeft, FiChevronRight, FiRefreshCw, FiPlus, FiClock, FiMenu, FiX, FiPlay, FiImage, FiFileText, FiHash, FiMessageCircle, FiZap, FiSearch, FiLayers, FiFilm } from 'react-icons/fi'

// ---------- Types ----------

interface SlideData {
  slide_number: number
  slide_type: string
  visual_suggestion: string
  caption_text: string
  design_notes: string
}

interface SceneData {
  scene_number: number
  duration: string
  shot_description: string
  text_overlay: string
  voiceover: string
}

interface CarouselData {
  carousel_title: string
  slides: SlideData[]
  instagram_caption: string
  hashtags: string[]
  engagement_hook: string
}

interface ReelData {
  reel_title: string
  total_duration: string
  scenes: SceneData[]
  instagram_caption: string
  hashtags: string[]
  engagement_hook: string
}

interface ContentResponse {
  topic: string
  content_focus: string
  research_summary: string
  carousel: CarouselData
  reel: ReelData
}

interface HistoryItem {
  id: string
  topic: string
  contentFocus: string
  timestamp: string
  data: ContentResponse
}

// ---------- Constants ----------

const AGENT_ID = '699a073df593bceea70a8035'

const CONTENT_FOCUS_OPTIONS = ['Educational', 'Product/Brand', 'News/Industry']

const SAMPLE_DATA: ContentResponse = {
  topic: 'Sustainable Fashion in 2025',
  content_focus: 'Educational',
  research_summary: 'The sustainable fashion industry is projected to reach $15.2 billion by 2027, growing at a CAGR of 9.7%. Gen Z consumers are driving demand, with 73% willing to pay more for sustainably produced items. Key trends include circular fashion models, biodegradable textiles, and AI-powered supply chain transparency. Major brands like Patagonia and Stella McCartney continue to lead, while startups using mushroom leather and recycled ocean plastics gain traction. Social media engagement on sustainability content has increased 340% year-over-year on Instagram.',
  carousel: {
    carousel_title: '5 Ways Sustainable Fashion Is Changing in 2025',
    slides: [
      { slide_number: 1, slide_type: 'Cover Hook', visual_suggestion: 'Split image: fast fashion landfill vs. lush green forest with recycled clothing hanging from branches', caption_text: 'Your wardrobe is about to change forever.', design_notes: 'Bold serif headline, muted earth-tone palette, slight texture overlay' },
      { slide_number: 2, slide_type: 'Statistic', visual_suggestion: 'Clean infographic with circular progress bar showing 73%', caption_text: '73% of Gen Z will pay MORE for sustainable fashion. The market shift is real.', design_notes: 'Large number focus, minimal background, accent color for the percentage' },
      { slide_number: 3, slide_type: 'Educational', visual_suggestion: 'Grid of 4 innovative materials: mushroom leather, pineapple fiber, recycled ocean plastic, lab-grown silk', caption_text: 'Meet the materials replacing traditional textiles: from mushroom leather to ocean-recycled polyester.', design_notes: 'Clean grid layout, each material with small label, nature-inspired color coding' },
      { slide_number: 4, slide_type: 'Tip/Action', visual_suggestion: 'Checklist graphic with hand-drawn style checkmarks', caption_text: '3 things to check before your next purchase: material source, labor certification, end-of-life plan.', design_notes: 'Handwritten font for checklist, warm background, approachable feel' },
      { slide_number: 5, slide_type: 'CTA', visual_suggestion: 'Minimal design with bold text and small brand elements', caption_text: 'Ready to shop smarter? Save this post and tag a friend who needs to see this.', design_notes: 'Strong CTA typography, include save/share icons, brand color accent bar' }
    ],
    instagram_caption: 'Sustainable fashion is not a trend -- it is the future of how we dress. From mushroom leather to AI-powered supply chains, 2025 is bringing massive shifts to your wardrobe.\n\nThe numbers speak for themselves: 73% of Gen Z consumers actively choose sustainable brands, and the industry is set to hit $15.2B by 2027.\n\nSwipe through to learn the 5 biggest changes happening right now, and what you can do about it.\n\nSave this for your next shopping trip!',
    hashtags: ['#SustainableFashion', '#EcoFriendly', '#ConsciousConsumer', '#SlowFashion', '#GreenFashion', '#EthicalStyle', '#FashionRevolution', '#CircularFashion'],
    engagement_hook: 'What is ONE sustainable fashion swap you have already made? Drop it below!'
  },
  reel: {
    reel_title: 'The Future of Fashion Is Here',
    total_duration: '45 seconds',
    scenes: [
      { scene_number: 1, duration: '0-5s', shot_description: 'Quick montage of fast fashion waste -- overflowing landfill, discarded clothes, factory smoke', text_overlay: 'This is fast fashion.', voiceover: 'Every year, 92 million tons of textiles end up in landfills.' },
      { scene_number: 2, duration: '5-12s', shot_description: 'Transition to beautiful sustainable fabrics being woven, close-up of organic cotton and mushroom leather', text_overlay: 'But things are changing...', voiceover: 'But a revolution is happening. New materials are replacing everything we thought we knew.' },
      { scene_number: 3, duration: '12-25s', shot_description: 'Quick cuts of innovative materials: mushroom leather bag, recycled ocean plastic sneakers, lab-grown silk dress', text_overlay: 'Mushroom leather. Ocean plastic. Lab-grown silk.', voiceover: 'Mushroom leather, ocean-recycled polyester, lab-grown silk. The future of fashion is being grown, not manufactured.' },
      { scene_number: 4, duration: '25-35s', shot_description: 'Person checking a sustainability label, scrolling a brand transparency app, receiving a package with recycled packaging', text_overlay: '73% of Gen Z choose sustainable', voiceover: 'And consumers are voting with their wallets. 73 percent of Gen Z actively choose sustainable brands.' },
      { scene_number: 5, duration: '35-45s', shot_description: 'Close-up of person styling a sustainable outfit, smiling at camera, end card with CTA', text_overlay: 'Shop smarter. Follow for more.', voiceover: 'Ready to make the switch? Follow for more sustainable style tips every week.' }
    ],
    instagram_caption: 'The fashion industry is responsible for 10% of global carbon emissions. But change is coming -- and it looks GOOD.\n\nFrom mushroom leather to recycled ocean plastics, sustainable materials are no longer the alternative. They are becoming the standard.\n\nWatch to see what is next for your wardrobe.\n\nFollow for weekly sustainable fashion content!',
    hashtags: ['#SustainableFashion', '#FashionTok', '#EcoStyle', '#GreenFashion', '#ConsciousClothing', '#FutureOfFashion', '#ReelsTrending'],
    engagement_hook: 'Would you wear mushroom leather? Yes or no -- tell me in the comments!'
  }
}

// ---------- Helpers ----------

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return ts
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

// ---------- Inline Components ----------

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [text])

  return (
    <button onClick={handleCopy} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-border bg-secondary text-secondary-foreground hover:bg-muted transition-colors" title={label ?? 'Copy to clipboard'}>
      {copied ? <FiCheck className="w-3 h-3" /> : <FiCopy className="w-3 h-3" />}
      {label ? <span>{copied ? 'Copied' : label}</span> : <span>{copied ? 'Copied' : 'Copy'}</span>}
    </button>
  )
}

function SkeletonLoader() {
  return (
    <div className="max-w-2xl mx-auto space-y-8 py-16 px-4">
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <FiSearch className="w-4 h-4 animate-pulse" />
          <span className="text-sm font-sans tracking-tight">Researching topic and crafting content...</span>
        </div>
        <div className="w-48 mx-auto h-1 bg-muted overflow-hidden">
          <div className="h-full bg-foreground/20 animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="border border-border bg-card p-6 space-y-3">
          <div className="h-5 bg-muted animate-pulse w-2/3" />
          <div className="h-3 bg-muted animate-pulse w-full" />
          <div className="h-3 bg-muted animate-pulse w-5/6" />
          <div className="h-3 bg-muted animate-pulse w-4/5" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-border bg-card p-6 space-y-3">
            <div className="h-4 bg-muted animate-pulse w-1/2" />
            <div className="h-3 bg-muted animate-pulse w-full" />
            <div className="h-3 bg-muted animate-pulse w-3/4" />
          </div>
          <div className="border border-border bg-card p-6 space-y-3">
            <div className="h-4 bg-muted animate-pulse w-1/2" />
            <div className="h-3 bg-muted animate-pulse w-full" />
            <div className="h-3 bg-muted animate-pulse w-3/4" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex-shrink-0 w-64 border border-border bg-card p-5 space-y-3">
              <div className="h-3 bg-muted animate-pulse w-1/3" />
              <div className="h-3 bg-muted animate-pulse w-full" />
              <div className="h-3 bg-muted animate-pulse w-2/3" />
              <div className="h-3 bg-muted animate-pulse w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SlideCard({ slide, index, total }: { slide: SlideData; index: number; total: number }) {
  const isFirst = index === 0
  const isLast = index === total - 1
  const slideText = `Slide ${slide?.slide_number ?? index + 1}: ${slide?.slide_type ?? ''}\n\nVisual: ${slide?.visual_suggestion ?? ''}\n\nCaption: ${slide?.caption_text ?? ''}\n\nDesign Notes: ${slide?.design_notes ?? ''}`

  return (
    <div className="flex-shrink-0 w-72 border border-border bg-card flex flex-col">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-secondary/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">{slide?.slide_number ?? index + 1}</span>
          <span className={`text-xs font-medium px-2 py-0.5 ${isFirst ? 'bg-[hsl(0,80%,45%)] text-white' : isLast ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}>
            {slide?.slide_type ?? 'Slide'}
          </span>
        </div>
        <CopyButton text={slideText} />
      </div>
      <div className="p-4 flex-1 space-y-3">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <FiImage className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Visual</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground/80">{slide?.visual_suggestion ?? ''}</p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <FiFileText className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Caption</span>
          </div>
          <p className="text-sm leading-relaxed font-medium">{slide?.caption_text ?? ''}</p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <FiLayers className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Design</span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{slide?.design_notes ?? ''}</p>
        </div>
      </div>
    </div>
  )
}

function SceneBlock({ scene, index }: { scene: SceneData; index: number }) {
  const sceneText = `Scene ${scene?.scene_number ?? index + 1} (${scene?.duration ?? ''})\n\nShot: ${scene?.shot_description ?? ''}\n\nText Overlay: ${scene?.text_overlay ?? ''}\n\nVoiceover: ${scene?.voiceover ?? ''}`

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 border border-border bg-card flex items-center justify-center text-xs font-mono font-medium flex-shrink-0">{scene?.scene_number ?? index + 1}</div>
        <div className="w-px flex-1 bg-border" />
      </div>
      <div className="flex-1 border border-border bg-card mb-4">
        <div className="px-4 py-2 border-b border-border flex items-center justify-between bg-secondary/50">
          <span className="text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5">{scene?.duration ?? ''}</span>
          <CopyButton text={sceneText} />
        </div>
        <div className="p-4 space-y-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <FiFilm className="w-3 h-3 text-muted-foreground" />
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Shot</span>
            </div>
            <p className="text-sm leading-relaxed">{scene?.shot_description ?? ''}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <FiFileText className="w-3 h-3 text-muted-foreground" />
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Text Overlay</span>
              </div>
              <p className="text-sm font-medium">{scene?.text_overlay ?? ''}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <FiMessageCircle className="w-3 h-3 text-muted-foreground" />
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Voiceover</span>
              </div>
              <p className="text-sm italic text-foreground/80">{scene?.voiceover ?? ''}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ContentMetaSection({ caption, hashtags, engagementHook }: { caption: string; hashtags: string[]; engagementHook: string }) {
  const safeHashtags = Array.isArray(hashtags) ? hashtags : []
  const allHashtagsText = safeHashtags.join(' ')

  return (
    <div className="space-y-4 mt-6">
      <div className="border border-border bg-card">
        <div className="px-4 py-2 border-b border-border flex items-center justify-between bg-secondary/50">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Instagram Caption</span>
          <CopyButton text={caption ?? ''} label="Copy Caption" />
        </div>
        <div className="p-4">
          {renderMarkdown(caption ?? '')}
        </div>
      </div>

      <div className="border border-border bg-card">
        <div className="px-4 py-2 border-b border-border flex items-center justify-between bg-secondary/50">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Hashtags</span>
          <CopyButton text={allHashtagsText} label="Copy All" />
        </div>
        <div className="p-4 flex flex-wrap gap-2">
          {safeHashtags.map((tag, i) => (
            <span key={i} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-secondary text-secondary-foreground border border-border">
              <FiHash className="w-3 h-3" />
              {typeof tag === 'string' ? tag.replace(/^#/, '') : String(tag)}
            </span>
          ))}
          {safeHashtags.length === 0 && <span className="text-xs text-muted-foreground">No hashtags available</span>}
        </div>
      </div>

      <div className="border border-border bg-card">
        <div className="px-4 py-2 border-b border-border flex items-center justify-between bg-secondary/50">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Engagement Hook</span>
          <CopyButton text={engagementHook ?? ''} label="Copy Hook" />
        </div>
        <div className="p-4">
          <p className="text-sm font-medium flex items-start gap-2">
            <FiZap className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'hsl(0, 80%, 45%)' }} />
            {engagementHook ?? 'No engagement hook available'}
          </p>
        </div>
      </div>
    </div>
  )
}

// ---------- Error Boundary ----------

class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---------- Main Page ----------

export default function Page() {
  const [topic, setTopic] = useState('')
  const [contentFocus, setContentFocus] = useState('Educational')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ContentResponse | null>(null)
  const [activeTab, setActiveTab] = useState<'carousel' | 'reel'>('carousel')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Load history on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('instacontent_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items)
    try {
      localStorage.setItem('instacontent_history', JSON.stringify(items))
    } catch {
      // ignore
    }
  }, [])

  const parseResponse = useCallback((raw: unknown): ContentResponse | null => {
    if (!raw) return null
    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw) as ContentResponse
      } catch {
        return null
      }
    }
    return raw as ContentResponse
  }, [])

  const handleGenerate = useCallback(async (topicOverride?: string, focusOverride?: string) => {
    const t = topicOverride ?? topic
    const f = focusOverride ?? contentFocus
    if (!t.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)
    setShowSampleData(false)
    setActiveAgentId(AGENT_ID)

    try {
      const message = `Topic: ${t.trim()}\nContent Focus: ${f}`
      const res = await callAIAgent(message, AGENT_ID)

      if (res.success) {
        const data = parseResponse(res?.response?.result)
        if (data) {
          setResult(data)
          setActiveTab('carousel')
          const newItem: HistoryItem = {
            id: generateId(),
            topic: data?.topic ?? t.trim(),
            contentFocus: data?.content_focus ?? f,
            timestamp: new Date().toISOString(),
            data
          }
          saveHistory([newItem, ...history.slice(0, 19)])
        } else {
          setError('Failed to parse response from agent. Please try again.')
        }
      } else {
        setError(res?.error ?? 'An error occurred while generating content.')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [topic, contentFocus, history, parseResponse, saveHistory])

  const loadHistoryItem = useCallback((item: HistoryItem) => {
    setResult(item.data)
    setTopic(item.topic)
    setContentFocus(item.contentFocus)
    setActiveTab('carousel')
    setSidebarOpen(false)
    setShowSampleData(false)
    setError(null)
  }, [])

  const handleNewTopic = useCallback(() => {
    setResult(null)
    setTopic('')
    setContentFocus('Educational')
    setError(null)
    setShowSampleData(false)
  }, [])

  const handleRegenerate = useCallback(() => {
    const t = result?.topic ?? topic
    const f = result?.content_focus ?? contentFocus
    handleGenerate(t, f)
  }, [result, topic, contentFocus, handleGenerate])

  const handleSampleToggle = useCallback(() => {
    if (!showSampleData) {
      setShowSampleData(true)
      setResult(SAMPLE_DATA)
      setTopic(SAMPLE_DATA.topic)
      setContentFocus(SAMPLE_DATA.content_focus)
      setActiveTab('carousel')
      setError(null)
    } else {
      setShowSampleData(false)
      setResult(null)
      setTopic('')
      setContentFocus('Educational')
    }
  }, [showSampleData])

  const scrollCarousel = useCallback((dir: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const amount = 300
      scrollContainerRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
    }
  }, [])

  const buildFullCarouselText = useCallback(() => {
    if (!result?.carousel) return ''
    const c = result.carousel
    const slides = Array.isArray(c?.slides) ? c.slides : []
    let text = `${c?.carousel_title ?? ''}\n\n`
    slides.forEach((s) => {
      text += `--- Slide ${s?.slide_number ?? ''}: ${s?.slide_type ?? ''} ---\nVisual: ${s?.visual_suggestion ?? ''}\nCaption: ${s?.caption_text ?? ''}\nDesign: ${s?.design_notes ?? ''}\n\n`
    })
    text += `\nCaption:\n${c?.instagram_caption ?? ''}\n\nHashtags: ${(Array.isArray(c?.hashtags) ? c.hashtags : []).join(' ')}\n\nEngagement Hook: ${c?.engagement_hook ?? ''}`
    return text
  }, [result])

  const buildFullReelText = useCallback(() => {
    if (!result?.reel) return ''
    const r = result.reel
    const scenes = Array.isArray(r?.scenes) ? r.scenes : []
    let text = `${r?.reel_title ?? ''} (${r?.total_duration ?? ''})\n\n`
    scenes.forEach((s) => {
      text += `--- Scene ${s?.scene_number ?? ''} (${s?.duration ?? ''}) ---\nShot: ${s?.shot_description ?? ''}\nText Overlay: ${s?.text_overlay ?? ''}\nVoiceover: ${s?.voiceover ?? ''}\n\n`
    })
    text += `\nCaption:\n${r?.instagram_caption ?? ''}\n\nHashtags: ${(Array.isArray(r?.hashtags) ? r.hashtags : []).join(' ')}\n\nEngagement Hook: ${r?.engagement_hook ?? ''}`
    return text
  }, [result])

  const displayData = result
  const slides = Array.isArray(displayData?.carousel?.slides) ? displayData.carousel.slides : []
  const scenes = Array.isArray(displayData?.reel?.scenes) ? displayData.reel.scenes : []
  const isInputState = !displayData && !loading

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.02em', lineHeight: '1.7' }}>
        {/* Fixed Header */}
        <header className="fixed top-0 left-0 right-0 z-40 bg-card border-b border-border">
          <div className="flex items-center justify-between px-4 md:px-6 h-14">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-secondary transition-colors" aria-label="Toggle sidebar">
                {sidebarOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
              </button>
              <h1 className="font-serif text-lg font-bold tracking-tight">InstaContent AI</h1>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-muted-foreground font-medium">Sample Data</span>
                <button onClick={handleSampleToggle} className={`relative w-9 h-5 transition-colors ${showSampleData ? 'bg-foreground' : 'bg-muted'}`} aria-label="Toggle sample data">
                  <span className={`absolute top-0.5 w-4 h-4 bg-card border border-border transition-transform ${showSampleData ? 'left-[18px]' : 'left-0.5'}`} />
                </button>
              </label>
            </div>
          </div>
        </header>

        {/* Sidebar */}
        <aside className={`fixed top-14 left-0 bottom-0 z-30 w-72 bg-card border-r border-border transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex flex-col h-full">
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Content History</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {history.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <FiClock className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">No history yet. Generate your first content to see it here.</p>
                </div>
              ) : (
                <div className="py-1">
                  {history.map((item) => (
                    <button key={item.id} onClick={() => loadHistoryItem(item)} className="w-full text-left px-4 py-3 hover:bg-secondary border-b border-border transition-colors">
                      <p className="text-sm font-medium truncate">{item?.topic ?? 'Untitled'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 bg-muted">{item?.contentFocus ?? ''}</span>
                        <span className="text-[10px] text-muted-foreground">{formatTimestamp(item?.timestamp ?? '')}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {history.length > 0 && (
              <div className="px-4 py-3 border-t border-border">
                <button onClick={() => saveHistory([])} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Clear history</button>
              </div>
            )}
          </div>
        </aside>

        {/* Sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-20 bg-black/10" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <main className="pt-14 min-h-screen">
          {/* Loading */}
          {loading && <SkeletonLoader />}

          {/* Error */}
          {error && !loading && (
            <div className="max-w-xl mx-auto mt-16 px-4">
              <div className="border border-border bg-card p-6">
                <p className="text-sm mb-3" style={{ color: 'hsl(0, 80%, 45%)' }}>{error}</p>
                <button onClick={() => setError(null)} className="text-xs text-muted-foreground hover:text-foreground transition-colors underline">Dismiss</button>
              </div>
            </div>
          )}

          {/* Input State */}
          {isInputState && !error && (
            <div className="max-w-xl mx-auto px-4 py-20">
              <div className="text-center mb-10">
                <h2 className="font-serif text-3xl font-bold tracking-tight mb-3">Create Instagram Content</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">Enter a topic and choose your content angle. Our AI researches the latest trends and crafts carousel posts and reel scripts tailored for maximum engagement.</p>
              </div>

              <div className="border border-border bg-card">
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-medium mb-2">Topic</label>
                    <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Enter your Instagram topic..." className="w-full px-4 py-3 border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors" onKeyDown={(e) => { if (e.key === 'Enter' && topic.trim()) handleGenerate() }} />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-medium mb-2">Content Focus</label>
                    <div className="flex flex-wrap gap-2">
                      {CONTENT_FOCUS_OPTIONS.map((opt) => (
                        <button key={opt} onClick={() => setContentFocus(opt)} className={`px-3 py-1.5 text-xs font-medium border transition-colors ${contentFocus === opt ? 'bg-foreground text-background border-foreground' : 'bg-card text-foreground border-border hover:bg-secondary'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button onClick={() => handleGenerate()} disabled={!topic.trim() || loading} className="w-full py-3 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    <FiZap className="w-4 h-4" />
                    Generate Content
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results State */}
          {displayData && !loading && (
            <div className="max-w-5xl mx-auto px-4 py-8">
              {/* Topic Banner */}
              <div className="border border-border bg-card mb-6">
                <div className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-xl font-bold tracking-tight">{displayData?.topic ?? 'Generated Content'}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-medium px-2 py-0.5 bg-secondary text-secondary-foreground">{displayData?.content_focus ?? ''}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={handleRegenerate} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-border hover:bg-secondary transition-colors disabled:opacity-40">
                        <FiRefreshCw className="w-3 h-3" />
                        Regenerate
                      </button>
                      <button onClick={handleNewTopic} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors">
                        <FiPlus className="w-3 h-3" />
                        New Topic
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Research Summary */}
              {displayData?.research_summary && (
                <div className="border border-border bg-card mb-6">
                  <div className="px-4 py-2 border-b border-border flex items-center justify-between bg-secondary/50">
                    <div className="flex items-center gap-2">
                      <FiSearch className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Research Summary</span>
                    </div>
                    <CopyButton text={displayData.research_summary} label="Copy" />
                  </div>
                  <div className="p-4">
                    {renderMarkdown(displayData.research_summary)}
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex border-b border-border mb-6">
                <button onClick={() => setActiveTab('carousel')} className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'carousel' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                  <FiImage className="w-4 h-4" />
                  Carousel
                </button>
                <button onClick={() => setActiveTab('reel')} className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'reel' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                  <FiPlay className="w-4 h-4" />
                  Reel
                </button>
              </div>

              {/* Carousel Tab */}
              {activeTab === 'carousel' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-lg font-bold tracking-tight">{displayData?.carousel?.carousel_title ?? 'Carousel'}</h3>
                    <CopyButton text={buildFullCarouselText()} label="Copy All" />
                  </div>

                  {slides.length > 0 ? (
                    <div className="relative">
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10">
                        <button onClick={() => scrollCarousel('left')} className="p-1.5 bg-card border border-border hover:bg-secondary transition-colors" aria-label="Scroll left">
                          <FiChevronLeft className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10">
                        <button onClick={() => scrollCarousel('right')} className="p-1.5 bg-card border border-border hover:bg-secondary transition-colors" aria-label="Scroll right">
                          <FiChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                      <div ref={scrollContainerRef} className="flex gap-4 overflow-x-auto px-8 pb-4" style={{ scrollbarWidth: 'thin' }}>
                        {slides.map((slide, i) => (
                          <SlideCard key={slide?.slide_number ?? i} slide={slide} index={i} total={slides.length} />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">No slides available</div>
                  )}

                  <ContentMetaSection caption={displayData?.carousel?.instagram_caption ?? ''} hashtags={displayData?.carousel?.hashtags ?? []} engagementHook={displayData?.carousel?.engagement_hook ?? ''} />
                </div>
              )}

              {/* Reel Tab */}
              {activeTab === 'reel' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-serif text-lg font-bold tracking-tight">{displayData?.reel?.reel_title ?? 'Reel'}</h3>
                      {displayData?.reel?.total_duration && (
                        <span className="text-xs text-muted-foreground mt-1 inline-flex items-center gap-1">
                          <FiClock className="w-3 h-3" />
                          {displayData.reel.total_duration}
                        </span>
                      )}
                    </div>
                    <CopyButton text={buildFullReelText()} label="Copy Full Script" />
                  </div>

                  {scenes.length > 0 ? (
                    <div className="space-y-0">
                      {scenes.map((scene, i) => (
                        <SceneBlock key={scene?.scene_number ?? i} scene={scene} index={i} />
                      ))}
                    </div>
                  ) : (
                    <div className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">No scenes available</div>
                  )}

                  <ContentMetaSection caption={displayData?.reel?.instagram_caption ?? ''} hashtags={displayData?.reel?.hashtags ?? []} engagementHook={displayData?.reel?.engagement_hook ?? ''} />
                </div>
              )}
            </div>
          )}

          {/* Agent Status Footer */}
          <div className="max-w-5xl mx-auto px-4 pb-8 mt-8">
            <div className="border border-border bg-card">
              <div className="px-4 py-2 border-b border-border bg-secondary/50">
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Powered By</span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { name: 'Content Orchestrator', id: AGENT_ID, desc: 'Coordinates workflow' },
                    { name: 'Web Research Agent', id: '699a0722cd190bcddb642811', desc: 'Researches trends' },
                    { name: 'Carousel Content Agent', id: '699a0722f6d0f69291ed8e0f', desc: 'Creates carousel posts' },
                    { name: 'Reel Content Agent', id: '699a0722cd25e10941100ad3', desc: 'Scripts reel content' }
                  ].map((agent) => (
                    <div key={agent.id} className="flex items-start gap-2 p-2">
                      <div className={`w-1.5 h-1.5 mt-1.5 flex-shrink-0 ${activeAgentId === agent.id ? 'animate-pulse' : ''}`} style={{ backgroundColor: activeAgentId === agent.id ? 'hsl(0, 80%, 45%)' : 'hsl(0, 0%, 70%)' }} />
                      <div>
                        <p className="text-xs font-medium leading-tight">{agent.name}</p>
                        <p className="text-[10px] text-muted-foreground">{agent.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </InlineErrorBoundary>
  )
}

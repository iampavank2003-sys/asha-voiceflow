import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, ClipboardList, ShieldCheck, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AshaShell } from '@/components/asha-shell';
import { VoiceInput } from '@/components/voice-input';
import { useAsha } from '@/components/asha-provider';
import { newRecord } from '@/lib/asha';
import community from '@/assets/asha-community.asset.json';
export const Route = createFileRoute('/')({ head: () => ({ meta: [{ title: 'ASHA VoiceFlow — CBAC Assessment' }, { name: 'description', content: 'Kannada-first, voice-powered CBAC assessment for ASHA workers.' }, { property: 'og:title', content: 'ASHA VoiceFlow — CBAC Assessment' }, { property: 'og:description', content: 'Kannada-first, voice-powered CBAC assessment for ASHA workers.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }), component: Home });
function Home() {
  const { store, update, text, notify, displayName } = useAsha(); const nav = useNavigate();
  const command = (s: string) => { if (/cbac|ಸಿಬಿಎಸಿ/i.test(s)) { update(st => ({ ...st, draft: st.draft ?? newRecord() })); void nav({ to: '/cbac' }); } else notify('Command not recognised. Say “CBAC Start” or select CBAC Assessment below.'); };
  return <AshaShell title="Home">
    <div className="heading-row"><div><div className="eyebrow">YOUR COMMUNITY. YOUR CARE.</div><h1 className="page-heading">{text(`Namaskara, ${displayName}`, `ನಮಸ್ಕಾರ, ${displayName}`)}</h1><p className="subheading">{text('A little less paperwork. A little more time for people.', 'ಕಡಿಮೆ ದಾಖಲಾತಿ. ಜನರಿಗಾಗಿ ಹೆಚ್ಚು ಸಮಯ.')}</p></div></div>
    <VoiceInput title='Say "CBAC Start"' subtitle='"CBAC Start" ಎಂದು ಹೇಳಿ' placeholder='Dictate "CBAC Start" with WISPR Flow, or type it…' onProcess={command} />
    <article className="module-card"><div className="module-art"><div><div className="module-number">COMMUNITY HEALTH</div><h3>CBAC<br />Assessment</h3></div><img src={community.url} alt="Community health worker with a mother and child" /></div><div className="module-body"><p>{text('Beneficiary details, health insurance, existing symptoms and Part A risk score — in one voice-first flow.', 'ಫಲಾನುಭವಿ ವಿವರ, ವಿಮೆ, ಲಕ್ಷಣಗಳು ಮತ್ತು ಭಾಗ ಎ — ಒಂದೇ ಧ್ವನಿ ಹರಿವಿನಲ್ಲಿ.')}</p><div className="module-meta"><span><Activity size={13} />Voice-assisted</span><span><ShieldCheck size={13} />Review before saving</span><span><ClipboardList size={13} />{store.assessments.length} saved</span></div><Button asChild size="lg" className="w-full"><Link to="/cbac">{store.draft ? 'Continue CBAC Assessment' : 'Open CBAC Assessment'}<ArrowRight size={15} /></Link></Button></div></article>
  </AshaShell>;
}

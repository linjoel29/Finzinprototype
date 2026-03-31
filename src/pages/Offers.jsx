import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Sparkles, ArrowUpRight, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import Skeleton from '../components/Skeleton';

const FALLBACK_OFFERS = [
  { id: 'fb-1', title: 'Spotify Premium Student', platform: 'Spotify', description: 'Get 1 month free, then ₹59/month for students.', discount: '50', link: 'https://spotify.com/in-en/student/', expiry: 'Ongoing', tag: 'MUSIC', color: '#1db954', emoji: '🎵' },
  { id: 'fb-2', title: 'Adobe Creative Cloud', platform: 'Adobe', description: 'Over 60% off Creative Cloud All Apps for students.', discount: '60', link: 'https://adobe.com/in/creativecloud/buy/students.html', expiry: 'Ongoing', tag: 'DESIGN', color: '#ff0000', emoji: '🎨' },
  { id: 'fb-3', title: 'Apple Education Pricing', platform: 'Apple', description: 'Save on a new Mac or iPad with Apple education pricing.', discount: '15', link: 'https://apple.com/in/shop/education-pricing', expiry: 'Ongoing', tag: 'TECH', color: '#000000', emoji: '💻' }
];
function RedirectionModal({ offer, onConfirm, onCancel }) {
  if (!offer) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', 
        backdropFilter: 'blur(8px)', zIndex: 3000, 
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
      }}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        style={{
          background: 'var(--card-bg)', border: '1px solid var(--border-color)', 
          borderRadius: '2rem', padding: '2.5rem', maxWidth: '440px', width: '100%',
          boxShadow: 'var(--box-shadow)', textAlign: 'center'
        }}
      >
        <div style={{
          width: '70px', height: '70px', background: 'rgba(245, 158, 11, 0.1)', 
          borderRadius: '22px', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--warning)'
        }}>
          <AlertTriangle size={36} />
        </div>
        
        <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
          External Link
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          You are leaving <strong style={{ color: 'var(--primary)' }}>Finzin</strong> and being redirected to <strong style={{ color: 'var(--text-primary)' }}>{offer.platform}</strong>. We are not responsible for content on external sites.
        </p>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={onCancel}
            style={{ 
              flex: 1, padding: '1rem', borderRadius: '14px', border: '1px solid var(--border-color)', 
              background: 'var(--input-bg)', color: 'var(--text-secondary)', 
              fontWeight: 800, cursor: 'pointer' 
            }}
          >
            Go Back
          </button>
          <button 
            onClick={onConfirm}
            className="btn-primary"
            style={{ flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            Continue <ExternalLink size={18} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [errorStatus, setErrorStatus] = useState(false);

  const fetchOffers = async (attempts = 3) => {
    setLoading(true);
    setErrorStatus(false);
    for (let i = 0; i < attempts; i++) {
      try {
        const res = await fetch('/api/offers');
        if (!res.ok) throw new Error('Network response was not ok');
        const r = await res.json();
        
        if (r.success && r.offers && r.offers.length > 0) {
          setOffers(r.offers);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error(`Offers fetch attempt ${i + 1} failed:`, err);
        // Wait 1s before retrying
        if (i < attempts - 1) await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Deep Frontend Fallback if all 3 attempts fail
    console.warn("Using local deep fallback for Offers");
    setOffers(FALLBACK_OFFERS);
    setLoading(false);
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleOpenLink = (offer) => {
    if (!offer.link || offer.link === '#') return;
    setSelectedOffer(offer);
  };

  const confirmRedirection = () => {
    if (selectedOffer) {
      window.open(selectedOffer.link, '_blank', 'noopener,noreferrer');
      setSelectedOffer(null);
    }
  };

  return (
    <div style={{ padding: '1.5rem', maxWidth: '520px', margin: '0 auto', paddingBottom: '120px' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontWeight: 900, fontSize: '2.5rem', letterSpacing: '-2px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          Real <span style={{ color: 'var(--secondary)' }}>Deals</span> <Sparkles size={28} className="text-glow" />
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 700 }}>Exclusive student rewards, verified daily</p>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <AnimatePresence mode="wait">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card" style={{ padding: '1.75rem', height: '220px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '1.25rem' }}>
                    <Skeleton width="70px" height="70px" borderRadius="22px" />
                    <div style={{ flex: 1 }}>
                      <Skeleton width="60%" height="1.5rem" style={{ marginBottom: '0.5rem' }} />
                      <Skeleton width="40%" height="0.8rem" />
                    </div>
                  </div>
                  <Skeleton width="100%" height="1rem" />
                  <Skeleton width="80%" height="1rem" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
                    <Skeleton width="100px" height="2rem" />
                    <Skeleton width="120px" height="2.8rem" borderRadius="1rem" />
                  </div>
                </div>
              ))}
            </div>
          ) : errorStatus ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <div style={{ color: 'var(--warning)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                <AlertTriangle size={48} />
              </div>
              <p style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Unable to fetch live data.</p>
              <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1.5rem' }}>Please try connecting again.</p>
              <button 
                onClick={() => fetchOffers()}
                className="btn-primary" 
                style={{ padding: '0.8rem 2rem', borderRadius: '1rem', fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
              >
                <RefreshCw size={18} /> Retry Connection
              </button>
            </div>
          ) : offers?.length > 0 ? (
            offers.map((o, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                key={o.id} 
                className="glass-card" 
                style={{ 
                  display: 'flex', flexDirection: 'column', padding: '1.75rem', gap: '1.25rem',
                  border: '1px solid var(--border-color)', boxShadow: 'var(--box-shadow)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ 
                    width: '70px', height: '70px', borderRadius: '22px', 
                    background: o.color || 'var(--accent-start)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', 
                    fontSize: '2.2rem', flexShrink: 0, color: '#fff',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '2px solid rgba(255,255,255,0.2)'
                  }}>
                    {o.emoji || '🎁'}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                      <p style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{o.title}</p>
                      {o.tag && (
                        <span style={{ 
                          fontSize: '0.65rem', padding: '4px 10px', borderRadius: '12px', 
                          background: 'var(--accent-start)', color: '#000', 
                          border: '1px solid var(--primary)', fontWeight: 900, whiteSpace: 'nowrap'
                        }}>
                          {o.tag}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 800, textTransform: 'uppercase' }}>{o.platform}</p>
                  </div>
                </div>

                <div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, fontWeight: 600, marginBottom: '1.25rem' }}>{o.description}</p>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--secondary)' }}>{o.discount}% OFF</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Expires: {o.expiry}</span>
                    </div>
                    <button 
                      onClick={() => handleOpenLink(o)}
                      className="btn-primary" 
                      style={{ padding: '0.8rem 1.5rem', borderRadius: '1rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      View Offer <ArrowUpRight size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontWeight: 800, fontSize: '1.1rem' }}>No offers available right now. Check back soon!</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ 
          marginTop: '4rem', padding: '1.75rem', 
          background: 'var(--accent-start)', 
          border: '1.5px solid var(--primary)', 
          borderRadius: '2rem', display: 'flex', gap: '1.25rem', alignItems: 'center'
        }}
      >
        <div style={{ 
          width: '50px', height: '50px', borderRadius: '16px', background: '#fff', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          color: 'var(--secondary)', boxShadow: '0 8px 20px rgba(0,0,0,0.05)', flexShrink: 0
        }}>
          <ShoppingBag size={24} />
        </div>
        <div>
          <h4 style={{ color: '#000', fontWeight: 900, fontSize: '1rem', marginBottom: '0.2rem' }}>Responsible Consumption</h4>
          <p style={{ fontSize: '0.8rem', color: '#4b5563', lineHeight: 1.6, fontWeight: 600 }}>
            <strong>Finzin Deals:</strong> Verified student discounts and tech deals to support responsible consumption.
          </p>
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedOffer && (
          <RedirectionModal 
            offer={selectedOffer} 
            onConfirm={confirmRedirection} 
            onCancel={() => setSelectedOffer(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useCms } from '../context/CmsContext';
import { adminApi } from '../lib/adminApi';

export const FloatingEnvelope: React.FC = () => {
  const { content } = useCms();
  const contactEmail = content.footer.contactEmail || 'prince@workprince.com';
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    const width = 138;
    const height = 110;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 4.4);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(2.5, 3, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xf4ced3, 0.8);
    rimLight.position.set(-3, -2, 2);
    scene.add(rimLight);

    const envelopeGroup = new THREE.Group();
    scene.add(envelopeGroup);

    const redMat = new THREE.MeshStandardMaterial({
      color: 0xe33529,
      roughness: 0.42,
      metalness: 0.05,
    });
    const darkRedMat = new THREE.MeshStandardMaterial({
      color: 0xb9261c,
      roughness: 0.5,
    });
    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xf3f3e9,
      roughness: 0.28,
    });

    // Envelope Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.38, 0.22), redMat);
    envelopeGroup.add(body);

    // Top Flap
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-1.06, 0);
    flapShape.lineTo(1.06, 0);
    flapShape.lineTo(0, -0.76);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    const flap = new THREE.Mesh(flapGeo, darkRedMat);
    flap.position.set(0, 0.68, 0.11);
    envelopeGroup.add(flap);

    // White Heart Wax Seal
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.14);
    heartShape.bezierCurveTo(0.18, -0.02, 0.22, 0.16, 0.1, 0.22);
    heartShape.bezierCurveTo(0.03, 0.25, 0, 0.18, 0, 0.14);
    heartShape.bezierCurveTo(0, 0.18, -0.03, 0.25, -0.1, 0.22);
    heartShape.bezierCurveTo(-0.22, 0.16, -0.18, -0.02, 0, -0.14);

    const sealGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    const seal = new THREE.Mesh(sealGeo, heartMat);
    seal.position.set(0, -0.05, 0.17);
    envelopeGroup.add(seal);

    let rafId = 0;
    const clock = new THREE.Clock();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderLoop = () => {
      const t = clock.getElapsedTime();
      if (!reduced) {
        envelopeGroup.rotation.y = Math.sin(t * 1.15) * 0.24;
        envelopeGroup.rotation.x = Math.cos(t * 0.85) * 0.1 + 0.06;
        envelopeGroup.position.y = Math.sin(t * 1.6) * 0.06;
      }
      renderer?.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      renderer?.dispose();
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isStaticHost =
      import.meta.env.VITE_STATIC_MODE === 'true' ||
      (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

    if (isStaticHost) {
      const subject = encodeURIComponent(`Hello Prince — from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      setSent(true);
      window.setTimeout(() => {
        setSent(false);
        dialogRef.current?.close();
      }, 1200);
      return;
    }

    setSending(true);
    setSendError('');
    try {
      await adminApi.submitContact({ name, email, message });
      setSent(true);
      window.setTimeout(() => {
        setSent(false);
        setName('');
        setEmail('');
        setMessage('');
        dialogRef.current?.close();
      }, 1400);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="pf"
        aria-label="e-mail prince"
        data-visible={visible ? 'true' : 'false'}
        data-cursor="say hi"
        onClick={() => dialogRef.current?.showModal()}
      >
        <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />
        <span className="pf-badge">SAY HI</span>
      </button>

      <dialog
        ref={dialogRef}
        className="sayhi-dialog"
        aria-labelledby="sayhi-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="sayhi-head">
          <div>
            <p className="micro cinnabar">DIRECT DISPATCH</p>
            <h2 id="sayhi-title" className="display" style={{ fontSize: '2.6rem', marginTop: '0.25rem' }}>
              SAY HI TO PRINCE
            </h2>
          </div>
          <button
            type="button"
            className="sayhi-close"
            aria-label="Close message dialog"
            onClick={() => dialogRef.current?.close()}
          >
            ✕
          </button>
        </div>

        <form className="sayhi-form" onSubmit={handleSubmit}>
          <div className="sayhi-field">
            <label htmlFor="sayhi-name" className="micro">
              YOUR NAME
            </label>
            <input
              id="sayhi-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex"
            />
          </div>

          <div className="sayhi-field">
            <label htmlFor="sayhi-email" className="micro">
              YOUR EMAIL
            </label>
            <input
              id="sayhi-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
            />
          </div>

          <div className="sayhi-field">
            <label htmlFor="sayhi-msg" className="micro">
              WHAT ARE WE BUILDING?
            </label>
            <textarea
              id="sayhi-msg"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me the plot, the brief, or the weird idea..."
            />
          </div>

          {sendError && (
            <p className="micro cinnabar" role="alert">
              {sendError}
            </p>
          )}

          <div className="sayhi-actions">
            <button type="button" className="btn-outline" onClick={handleCopyEmail}>
              {copied ? 'COPIED EMAIL ✓' : `COPY ${contactEmail.toUpperCase()}`}
            </button>
            <button type="submit" className="btn-cinnabar" disabled={sending}>
              {sent ? 'SEALED & SENT ✓' : sending ? 'SENDING...' : 'SEND NOTE →'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
};

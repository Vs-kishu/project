import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FormEvent, PointerEvent } from "react";
import { PhIcon } from "../components/Icon";
import { Modal } from "../components/ui";
import { TAKEN_USERNAMES } from "../lib/data";
import { AuthError } from "./AuthScreens";

export type ProfileDraft = { firstName: string; lastName: string; username: string; avatarUrl: string };

type ProfileSetupProps = {
  initial: ProfileDraft;
  onComplete: (profile: ProfileDraft) => void;
};

const MAX_BYTES = 5 * 1024 * 1024;
const USERNAME_PATTERN = /^[a-z0-9._]{3,24}$/;
const TAKEN_MESSAGE = "This username is already taken.";

function suggestionsFor(first: string, last: string) {
  const f = first.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = last.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const base = f || "creator";
  const options = [l ? `${base}.${l}` : `${base}.official`, l ? `${base}_${l[0]}` : `${base}_1`, `its${base}`, `${base}.creates`];
  return options.filter((option) => !TAKEN_USERNAMES.includes(option)).slice(0, 3);
}

/** Untitled-UI style "user" glyph used in the empty avatar. */
function UserGlyph() {
  return (
    <svg className="photo-placeholder-icon" width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="7.5" r="4" />
      <path d="M5 20.5c0-3 2.4-5.5 5.4-5.5h3.2c3 0 5.4 2.5 5.4 5.5v.5H5Z" />
    </svg>
  );
}

export default function ProfileSetup({ initial, onComplete }: ProfileSetupProps) {
  const [draft, setDraft] = useState(initial);
  const [photoError, setPhotoError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [cropSource, setCropSource] = useState("");
  const [uploadFailed, setUploadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const update = (patch: Partial<ProfileDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const ready = Boolean(draft.firstName.trim() && draft.lastName.trim() && draft.username.trim());

  const pickFile = () => fileInput.current?.click();

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setPhotoError("Please use a PNG or JPG image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    setPhotoError("");
    const reader = new FileReader();
    reader.onerror = () => setUploadFailed(true);
    reader.onload = () => {
      const url = String(reader.result);
      const probe = new Image();
      probe.onload = () => setCropSource(url);
      probe.onerror = () => setUploadFailed(true);
      probe.src = url;
    };
    reader.readAsDataURL(file);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!USERNAME_PATTERN.test(draft.username)) {
      setUsernameError("Use 3–24 lowercase letters, numbers, dots or underscores.");
      return;
    }
    if (TAKEN_USERNAMES.includes(draft.username)) {
      setUsernameError(TAKEN_MESSAGE);
      return;
    }
    if (!draft.avatarUrl) {
      setPhotoError("A profile photo is required");
      return;
    }
    setSaving(true);
    window.setTimeout(() => onComplete({ ...draft, firstName: draft.firstName.trim(), lastName: draft.lastName.trim() }), 500);
  };

  return (
    <>
      <form className="auth-card profile-card" aria-label="Complete your profile" onSubmit={submit} noValidate>
        <h1>Complete your profile</h1>
        <p className="profile-lead">This is how fans will see you.</p>

        {draft.avatarUrl ? (
          <div className="photo-picker has-photo">
            <button type="button" className="photo-button" onClick={pickFile} aria-label="Replace profile photo">
              <img src={draft.avatarUrl} alt="Your profile photo" />
            </button>
            <button type="button" className="replace-photo" onClick={pickFile}>Replace Photo</button>
          </div>
        ) : (
          <div className="photo-picker">
            <button
              type="button"
              className={`photo-button ${photoError ? "is-invalid" : ""}`}
              onClick={pickFile}
              aria-label="Add profile photo"
              aria-describedby={photoError ? "photo-error" : undefined}
            >
              <UserGlyph />
              <span className="photo-plus" aria-hidden="true">+</span>
            </button>
          </div>
        )}
        <input ref={fileInput} type="file" accept="image/png,image/jpeg" className="visually-hidden" tabIndex={-1} onChange={onFile} />
        {photoError && <AuthError id="photo-error" iconSize={16} className="photo-error">{photoError}</AuthError>}

        <div className="name-grid">
          <div className="profile-field">
            <label htmlFor="first-name">First Name</label>
            <input id="first-name" className="field profile-input" autoComplete="given-name" placeholder="First name" value={draft.firstName} onChange={(event) => update({ firstName: event.target.value })} />
          </div>
          <div className="profile-field">
            <label htmlFor="last-name">Last Name</label>
            <input id="last-name" className="field profile-input" autoComplete="family-name" placeholder="Last name" value={draft.lastName} onChange={(event) => update({ lastName: event.target.value })} />
          </div>
        </div>

        <div className="profile-field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            className={`field profile-input ${usernameError ? "is-invalid" : ""}`}
            autoComplete="username"
            placeholder="Choose a username"
            value={draft.username}
            aria-invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? "username-error" : undefined}
            onChange={(event) => { update({ username: event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "") }); setUsernameError(""); }}
          />
          {usernameError && <AuthError id="username-error">{usernameError}</AuthError>}
          {usernameError === TAKEN_MESSAGE && (
            <div className="username-suggestions">
              <span>Try:</span>
              {suggestionsFor(draft.firstName, draft.lastName).map((option) => (
                <button type="button" key={option} onClick={() => { update({ username: option }); setUsernameError(""); }}>{option}</button>
              ))}
            </div>
          )}
        </div>
        <p className="profile-url">creators.app/{draft.username || "username"}</p>
        <button
          className={`btn btn-dark btn-block profile-submit ${photoError ? "is-blocked" : ""}`}
          type="submit"
          disabled={!ready || saving || Boolean(photoError)}
        >
          {saving ? "Saving…" : "Continue"}
        </button>
      </form>

      {cropSource && (
        <CropModal
          source={cropSource}
          onCancel={() => setCropSource("")}
          onSave={(url) => { update({ avatarUrl: url }); setCropSource(""); setPhotoError(""); }}
        />
      )}

      {uploadFailed && (
        <Modal onClose={() => setUploadFailed(false)} labelledBy="upload-failed-title" className="photo-modal">
          <h2 id="upload-failed-title">Upload failed</h2>
          <p className="photo-modal-lead">Check your connection and try again.</p>
          <div className="upload-failed-panel">
            <span><PhIcon name="warning" size={28} /></span>
            <strong>Upload failed</strong>
          </div>
          <div className="photo-modal-actions">
            <button type="button" className="photo-cancel" onClick={() => setUploadFailed(false)}>Cancel</button>
            <button type="button" className="btn btn-dark photo-primary" onClick={() => { setUploadFailed(false); pickFile(); }}>Try Again</button>
          </div>
        </Modal>
      )}
    </>
  );
}

/* ---------- Crop modal: drag to reposition, slider to zoom, exports a 400×400 crop ---------- */

const RING_RATIO = 280 / 376;

function CropModal({ source, onCancel, onSave }: { source: string; onCancel: () => void; onSave: (url: string) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement | null>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [zoom, setZoom] = useState(1.5);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({ w: 1, h: 1 });

  useEffect(() => {
    const img = new Image();
    img.onload = () => { image.current = img; setNatural({ w: img.naturalWidth, h: img.naturalHeight }); };
    img.src = source;
  }, [source]);

  const geometry = () => {
    const size = frame.current?.clientWidth ?? 376;
    const scale = Math.max(size / natural.w, size / natural.h) * zoom;
    const circle = size * RING_RATIO;
    return { size, scale, circle };
  };

  const clamp = (x: number, y: number) => {
    const { scale, circle } = geometry();
    const maxX = Math.max(0, (natural.w * scale - circle) / 2);
    const maxY = Math.max(0, (natural.h * scale - circle) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  };

  useEffect(() => { setOffset((current) => clamp(current.x, current.y)); }, [zoom, natural]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setOffset(clamp(drag.current.ox + event.clientX - drag.current.x, drag.current.oy + event.clientY - drag.current.y));
  };

  const save = () => {
    const img = image.current;
    if (!img) return;
    const { scale, circle } = geometry();
    const sourceSize = circle / scale;
    const sx = natural.w / 2 - offset.x / scale - sourceSize / 2;
    const sy = natural.h / 2 - offset.y / scale - sourceSize / 2;
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;
    canvas.getContext("2d")?.drawImage(img, sx, sy, sourceSize, sourceSize, 0, 0, 400, 400);
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };

  const { scale } = geometry();

  return (
    <Modal onClose={onCancel} labelledBy="crop-title" className="photo-modal">
      <h2 id="crop-title">Crop your photo</h2>
      <p className="photo-modal-lead">For best results, use a PNG or JPG image at least 300 × 300px.</p>
      <div
        ref={frame}
        className="crop-frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current = null; }}
        aria-label="Drag to reposition your photo"
      >
        <img
          src={source}
          alt=""
          draggable={false}
          style={{ width: natural.w * scale, height: natural.h * scale, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
        />
        <span className="crop-ring" />
      </div>
      <label className="zoom-row">
        <PhIcon name="image" size={16} />
        <span className="visually-hidden">Zoom</span>
        <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} style={{ "--fill": `${((zoom - 1) / 2) * 100}%` } as CSSProperties} />
        <PhIcon name="image" size={20} />
      </label>
      <div className="photo-modal-actions">
        <button type="button" className="photo-cancel" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-dark photo-primary" onClick={save} data-autofocus>Save Photo</button>
      </div>
    </Modal>
  );
}

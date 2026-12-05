import React, { useEffect, useState } from 'react';
import {
  Activity,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import {
  changeOwnPassword,
  createTeamUser,
  deleteTeamUser,
  fetchOwnerTelemetry,
  fetchTeamUsers,
  loginWithCredentials
} from '../utils/authSyncService';
import { toKhmerDigits } from '../utils/khmerUtils';

function formatKhmerDateTime(isoStr) {
  if (!isoStr) return 'មិនទាន់ធ្លាប់ចូល';
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '—';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${toKhmerDigits(dd)}/${toKhmerDigits(mm)}/${toKhmerDigits(yyyy)} ${toKhmerDigits(hh)}:${toKhmerDigits(min)}`;
  } catch {
    return '—';
  }
}

function getActionLabelKh(action) {
  const map = {
    login: '🔑 ចូលប្រព័ន្ធ',
    state_sync: '☁️ កែប្រែ/រក្សាទុកទិន្នន័យ',
    donor_sync: '🪷 បន្ថែម/កែសប្បុរសជន',
    user_create: '➕ បន្ថែមសមាជិកថ្មី',
    user_delete: '🗑️ លុបសមាជិក',
    password_change: '🔒 ប្ដូរពាក្យសម្ងាត់',
    backup_restore: '📂 ស្ដារ Backup'
  };
  return map[action] || action;
}

function isMobileTouchViewport() {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth <= 1080 ||
    Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
  );
}

function resetMobileViewportAfterInput() {
  if (!isMobileTouchViewport()) return;
  try {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  } catch {
    // ignore
  }
}

/**
 * Login Modal — Used by Viewer to authenticate as Owner / Admin / Assistant.
 * Never reveals any hidden Owner role or credentials.
 */
export function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setPassword('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    resetMobileViewportAfterInput();
    onClose();
    if (isMobileTouchViewport()) {
      window.setTimeout(resetMobileViewportAfterInput, 80);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const result = await loginWithCredentials(username.trim(), password);
      resetMobileViewportAfterInput();
      onLoginSuccess(result.user);
      onClose();
      if (isMobileTouchViewport()) {
        window.setTimeout(resetMobileViewportAfterInput, 80);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="oa-auth-backdrop oa-no-print" onClick={handleClose} role="dialog" aria-modal="true" aria-label="ចូលគណនីប្រព័ន្ធ">
      <div className="oa-auth-modal oa-auth-login-card" onClick={(e) => e.stopPropagation()}>
        <div className="oa-auth-modal-head">
          <div className="oa-auth-modal-title-wrap">
            <span className="oa-auth-modal-icon">
              <KeyRound size={18} />
            </span>
            <div>
              <h3>ចូលគណនីគ្រប់គ្រង</h3>
              <p>វត្តខេមវ័ន (បឹងស្នាយ)</p>
            </div>
          </div>
          <button type="button" className="oa-auth-close-btn" onClick={handleClose} aria-label="បិទ">
            <X size={18} />
          </button>
        </div>

        <form className="oa-auth-form" onSubmit={handleSubmit}>
          <div className="oa-auth-field">
            <label htmlFor="oa-login-username">ឈ្មោះគណនី (Username)</label>
            <input
              id="oa-login-username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="បញ្ចូលឈ្មោះគណនី..."
              required
              autoFocus={!isMobileTouchViewport()}
            />
          </div>

          <div className="oa-auth-field">
            <label htmlFor="oa-login-password">ពាក្យសម្ងាត់ (Password / PIN)</label>
            <div className="oa-auth-pw-wrap">
              <input
                id="oa-login-password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="បញ្ចូលពាក្យសម្ងាត់..."
                required
              />
              <button
                type="button"
                className="oa-auth-pw-toggle"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {errorMsg && <div className="oa-auth-alert oa-is-error">{errorMsg}</div>}

          <button type="submit" className="oa-auth-submit-btn" disabled={loading}>
            <LogIn size={16} />
            <span>{loading ? 'កំពុងផ្ទៀងផ្ទាត់...' : 'ចូលប្រព័ន្ធ'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Unified Account / Team Management / Stealth Owner Dashboard Modal
 *  - Stealth Guarantee: Admin & Assistant NEVER see any Owner tab, Owner account, or Owner label!
 *  - Hierarchy Guarantee: Primary Admin (`Phanit`) can remove Admin #2+ & Assistants;
 *    Admin #2+ CANNOT remove Primary Admin OR Assistants (locked in both UI & API 403).
 */
export function AccountTeamModal({
  isOpen,
  initialTab = 'account',
  authUser,
  capabilities,
  cloudSyncStatus,
  onClose,
  onLogout
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Change Password state
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  // Team Management state (Admin & Owner)
  const [teamUsers, setTeamUsers] = useState([]);
  const [teamCounts, setTeamCounts] = useState({ admins: 0, assistants: 0 });
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamMsg, setTeamMsg] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState('assistant');
  const [newPassword, setNewPassword] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Stealth Owner Telemetry state (ONLY fetched & rendered when capabilities.isOwner === true)
  const [telemetry, setTelemetry] = useState(null);
  const [telemetryLoading, setTelemetryLoading] = useState(false);
  const [telemetryError, setTelemetryError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    // Never allow non-owner to land on owner tab
    const safeTab =
      initialTab === 'owner' && !capabilities.isOwner
        ? 'account'
        : initialTab === 'team' && !capabilities.canManageTeam
          ? 'account'
          : initialTab;
    setActiveTab(safeTab);
    setPwMsg(null);
    setTeamMsg(null);
    setConfirmDeleteId(null);
  }, [isOpen, initialTab, capabilities.isOwner, capabilities.canManageTeam]);

  const loadTeam = async () => {
    if (!capabilities.canManageTeam) return;
    setTeamLoading(true);
    setTeamMsg(null);
    try {
      const res = await fetchTeamUsers();
      setTeamUsers(res.users || []);
      setTeamCounts(res.counts || { admins: 0, assistants: 0 });
    } catch (err) {
      setTeamMsg({ type: 'error', text: err?.message || 'មិនអាចទាញបញ្ជីសមាជិកបានទេ' });
    } finally {
      setTeamLoading(false);
    }
  };

  const loadOwnerTelemetry = async () => {
    if (!capabilities.isOwner) return;
    setTelemetryLoading(true);
    setTelemetryError('');
    try {
      const data = await fetchOwnerTelemetry();
      setTelemetry(data);
    } catch (err) {
      setTelemetryError(err?.message || 'មិនអាចទាញទិន្នន័យស្ថិតិបានទេ');
    } finally {
      setTelemetryLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (activeTab === 'team' && capabilities.canManageTeam) {
      loadTeam();
    } else if (activeTab === 'owner' && capabilities.isOwner) {
      loadOwnerTelemetry();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeTab]);

  if (!isOpen || !authUser) return null;

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPw.length < 3) {
      setPwMsg({ type: 'error', text: 'ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៣ តួអក្សរ' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ type: 'error', text: 'ពាក្យសម្ងាត់ថ្មីទាំង ២ មិនដូចគ្នាទេ' });
      return;
    }
    setPwLoading(true);
    try {
      const res = await changeOwnPassword(curPw, newPw);
      setPwMsg({ type: 'success', text: res.message || '✅ បានប្ដូរពាក្យសម្ងាត់ជោគជ័យ!' });
      setCurPw('');
      setNewPw('');
      setConfirmPw('');
    } catch (err) {
      setPwMsg({ type: 'error', text: err?.message || 'ប្ដូរពាក្យសម្ងាត់មិនជោគជ័យទេ' });
    } finally {
      setPwLoading(false);
    }
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setTeamMsg(null);
    setCreateLoading(true);
    try {
      await createTeamUser({
        username: newUsername.trim(),
        displayName: newDisplayName.trim() || newUsername.trim(),
        role: newRole,
        password: newPassword
      });
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
      setTeamMsg({
        type: 'success',
        text: `✅ បានបន្ថែម ${newRole === 'admin' ? 'Admin' : 'Assistant'} ថ្មីជោគជ័យ!`
      });
      await loadTeam();
    } catch (err) {
      setTeamMsg({ type: 'error', text: err?.message || 'បន្ថែមសមាជិកមិនជោគជ័យទេ' });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteMember = async (userId) => {
    setTeamMsg(null);
    try {
      await deleteTeamUser(userId);
      setConfirmDeleteId(null);
      setTeamMsg({ type: 'success', text: '✅ បានដកសមាជិកចេញពីប្រព័ន្ធរួចរាល់!' });
      await loadTeam();
    } catch (err) {
      setTeamMsg({ type: 'error', text: err?.message || 'មិនអាចលុបសមាជិកបានទេ' });
    }
  };

  const roleBadgeLabel = capabilities.isOwner
    ? '👁️ Owner'
    : capabilities.isPrimaryAdmin
      ? '👑 Admin ទី ១'
      : capabilities.isAdmin
        ? '🛡️ Admin'
        : '📝 ជំនួយការ (Assistant)';

  const permissionSummary = capabilities.isOwner
    ? 'សិទ្ធិពេញ ១០០% + មើលសកម្មភាព អ្នកចូលមើល និងសមាជិកទាំងអស់ (លាក់វត្តមានពី Admin)'
    : capabilities.isPrimaryAdmin
      ? 'សិទ្ធិគ្រប់គ្រងពេញលេញលើឯកសារទាំងអស់ អាចបន្ថែម/ដក Admin ទី ២ និង Assistant'
      : capabilities.isAdmin
        ? 'សិទ្ធិគ្រប់គ្រងពេញលេញលើឯកសារទាំងអស់ និងអាចអញ្ជើញ Admin/Assistant (មិនអាចលុប Admin ទី ១ ឬ Assistant)'
        : 'អាចមើលទិន្នន័យគ្រប់ទំព័រ និងបន្ថែម/កែតែឈ្មោះ និងបច្ច័យសប្បុរសជនក្នុងពិធីបុណ្យប៉ុណ្ណោះ';

  const handleCloseModal = () => {
    resetMobileViewportAfterInput();
    onClose();
    if (isMobileTouchViewport()) {
      window.setTimeout(resetMobileViewportAfterInput, 80);
    }
  };

  return (
    <div className="oa-auth-backdrop oa-no-print" onClick={handleCloseModal} role="dialog" aria-modal="true" aria-label="គណនី និងការគ្រប់គ្រង">
      <div className="oa-auth-modal oa-auth-panel-wide" onClick={(e) => e.stopPropagation()}>
        <div className="oa-auth-modal-head">
          <div className="oa-auth-modal-title-wrap">
            <span className="oa-auth-modal-icon">
              <Shield size={18} />
            </span>
            <div>
              <h3>
                {authUser.displayName}{' '}
                <span className="oa-auth-role-chip">{roleBadgeLabel}</span>
              </h3>
              <p>
                @{authUser.username}
                {cloudSyncStatus ? ` • ${cloudSyncStatus}` : ''}
              </p>
            </div>
          </div>
          <button type="button" className="oa-auth-close-btn" onClick={handleCloseModal} aria-label="បិទ">
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="oa-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'account'}
            className={`oa-auth-tab-btn ${activeTab === 'account' ? 'oa-is-active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            <KeyRound size={14} />
            <span>គណនី</span>
          </button>

          {capabilities.canManageTeam && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'team'}
              className={`oa-auth-tab-btn ${activeTab === 'team' ? 'oa-is-active' : ''}`}
              onClick={() => setActiveTab('team')}
            >
              <Users size={14} />
              <span>ក្រុមការងារ</span>
            </button>
          )}

          {/* STRICT STEALTH: Only rendered when caller is Owner */}
          {capabilities.isOwner && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'owner'}
              className={`oa-auth-tab-btn oa-auth-tab-owner ${activeTab === 'owner' ? 'oa-is-active' : ''}`}
              onClick={() => setActiveTab('owner')}
            >
              <Activity size={14} />
              <span>តាមដាន (Owner)</span>
            </button>
          )}
        </div>

        <div className="oa-auth-modal-body">
          {/* TAB 1: ACCOUNT & CHANGE PASSWORD */}
          {activeTab === 'account' && (
            <div className="oa-auth-section">
              <div className="oa-auth-perm-card">
                <strong>សិទ្ធិប្រើប្រាស់របស់គណនីអ្នក៖</strong>
                <p>{permissionSummary}</p>
              </div>

              <form className="oa-auth-form oa-auth-subbox" onSubmit={handlePasswordSubmit}>
                <h4 className="oa-auth-subbox-title">🔑 ប្ដូរពាក្យសម្ងាត់ផ្ទាល់ខ្លួន</h4>
                <div className="oa-auth-field">
                  <label>ពាក្យសម្ងាត់បច្ចុប្បន្ន</label>
                  <input
                    type="password"
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                    placeholder="បញ្ចូលពាក្យសម្ងាត់ចាស់..."
                    required
                  />
                </div>
                <div className="oa-auth-grid-2">
                  <div className="oa-auth-field">
                    <label>ពាក្យសម្ងាត់ថ្មី</label>
                    <input
                      type="password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="យ៉ាងតិច ៣ តួអក្សរ..."
                      required
                    />
                  </div>
                  <div className="oa-auth-field">
                    <label>បញ្ជាក់ពាក្យសម្ងាត់ថ្មី</label>
                    <input
                      type="password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="បញ្ចូលម្ដងទៀត..."
                      required
                    />
                  </div>
                </div>
                {pwMsg && (
                  <div className={`oa-auth-alert ${pwMsg.type === 'error' ? 'oa-is-error' : 'oa-is-ok'}`}>
                    {pwMsg.text}
                  </div>
                )}
                <button type="submit" className="oa-auth-submit-btn" disabled={pwLoading}>
                  {pwLoading ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកពាក្យសម្ងាត់ថ្មី'}
                </button>
              </form>

              <button
                type="button"
                className="oa-auth-logout-btn"
                onClick={() => {
                  resetMobileViewportAfterInput();
                  onLogout();
                  onClose();
                  if (isMobileTouchViewport()) {
                    window.setTimeout(resetMobileViewportAfterInput, 80);
                  }
                }}
              >
                <LogOut size={15} />
                <span>ចាកចេញពីគណនី (ត្រឡប់ជា User មើលធម្មតា)</span>
              </button>
            </div>
          )}

          {/* TAB 2: TEAM MANAGEMENT (Admin & Owner ONLY; Stealth filters out Owner) */}
          {activeTab === 'team' && capabilities.canManageTeam && (
            <div className="oa-auth-section">
              <div className="oa-auth-team-summary">
                <span>🛡️ Admin៖ <strong>{toKhmerDigits(teamCounts.admins)} នាក់</strong></span>
                <span>📝 Assistant៖ <strong>{toKhmerDigits(teamCounts.assistants)} នាក់</strong></span>
                <button type="button" className="oa-auth-mini-btn" onClick={loadTeam} disabled={teamLoading}>
                  <RefreshCw size={13} />
                  <span>ទាញថ្មី</span>
                </button>
              </div>

              <form className="oa-auth-form oa-auth-subbox" onSubmit={handleCreateMember}>
                <h4 className="oa-auth-subbox-title">
                  <UserPlus size={15} /> អញ្ជើញ / បន្ថែមសមាជិកថ្មី
                </h4>
                <div className="oa-auth-grid-2">
                  <div className="oa-auth-field">
                    <label>ឈ្មោះគណនី (អង់គ្លេស/លេខ)</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="ឧ. sokha"
                      required
                    />
                  </div>
                  <div className="oa-auth-field">
                    <label>ឈ្មោះបង្ហាញ (ខ្មែរ/អង់គ្លេស)</label>
                    <input
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="ឧ. លោក សុខា"
                    />
                  </div>
                </div>
                <div className="oa-auth-field">
                  <label>ឋានៈ (Role)</label>
                  <div
                    className="oa-auth-role-grid"
                    role="radiogroup"
                    aria-label="ជ្រើសឋានៈសមាជិក"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={newRole === 'assistant'}
                      className={`oa-auth-role-card ${newRole === 'assistant' ? 'oa-is-selected' : ''}`}
                      onClick={() => setNewRole('assistant')}
                    >
                      <span className="oa-auth-role-card-head">
                        <span className="oa-auth-role-card-title">📝 Assistant</span>
                        <span className="oa-auth-role-check" aria-hidden="true">
                          {newRole === 'assistant' && <Check size={11} strokeWidth={3} />}
                        </span>
                      </span>
                      <span className="oa-auth-role-card-desc">បន្ថែម/កែតែសប្បុរសជន</span>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={newRole === 'admin'}
                      className={`oa-auth-role-card ${newRole === 'admin' ? 'oa-is-selected' : ''}`}
                      onClick={() => setNewRole('admin')}
                    >
                      <span className="oa-auth-role-card-head">
                        <span className="oa-auth-role-card-title">🛡️ Admin</span>
                        <span className="oa-auth-role-check" aria-hidden="true">
                          {newRole === 'admin' && <Check size={11} strokeWidth={3} />}
                        </span>
                      </span>
                      <span className="oa-auth-role-card-desc">គ្រប់គ្រងឯកសារទាំងអស់</span>
                    </button>
                  </div>
                </div>
                <div className="oa-auth-field">
                  <label>ពាក្យសម្ងាត់ដំបូង</label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="ឧ. 123456"
                    required
                  />
                </div>
                {teamMsg && (
                  <div className={`oa-auth-alert ${teamMsg.type === 'error' ? 'oa-is-error' : 'oa-is-ok'}`}>
                    {teamMsg.text}
                  </div>
                )}
                <button type="submit" className="oa-auth-submit-btn" disabled={createLoading}>
                  <UserPlus size={15} />
                  <span>{createLoading ? 'កំពុងបង្កើត...' : 'បង្កើតគណនីសមាជិកថ្មី'}</span>
                </button>
              </form>

              <div className="oa-auth-member-list">
                {teamLoading ? (
                  <div className="oa-auth-empty">កំពុងទាញបញ្ជីសមាជិក...</div>
                ) : teamUsers.length === 0 ? (
                  <div className="oa-auth-empty">មិនទាន់មានសមាជិកទេ</div>
                ) : (
                  teamUsers.map((m) => (
                    <div key={m.id} className="oa-auth-member-row">
                      <div className="oa-auth-member-info">
                        <div className="oa-auth-member-top">
                          <strong>{m.displayName}</strong>
                          <span className={`oa-auth-member-badge oa-role-${m.role}`}>
                            {m.isPrimaryAdmin
                              ? '👑 Admin ទី ១'
                              : m.role === 'admin'
                                ? '🛡️ Admin'
                                : '📝 Assistant'}
                          </span>
                          {m.id === authUser.id && <span className="oa-auth-me-tag">អ្នក</span>}
                        </div>
                        <div className="oa-auth-member-meta">
                          @{m.username} • បង្កើតដោយ៖ {m.createdBy}
                        </div>
                      </div>

                      <div className="oa-auth-member-actions">
                        {m.canRemove ? (
                          confirmDeleteId === m.id ? (
                            <div className="oa-auth-confirm-del">
                              <button
                                type="button"
                                className="oa-auth-del-yes"
                                onClick={() => handleDeleteMember(m.id)}
                              >
                                លុប
                              </button>
                              <button
                                type="button"
                                className="oa-auth-del-no"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                ទេ
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="oa-auth-del-btn"
                              onClick={() => setConfirmDeleteId(m.id)}
                              title="ដកសមាជិកនេះចេញ"
                            >
                              <Trash2 size={14} />
                            </button>
                          )
                        ) : (
                          m.id !== authUser.id && (
                            <span className="oa-auth-protected-tag" title="ការពារតាមឋានានុក្រម">
                              🔒 ការពារ
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: STEALTH OWNER TELEMETRY DASHBOARD (Strictly Owner ONLY) */}
          {activeTab === 'owner' && capabilities.isOwner && (
            <div className="oa-auth-section">
              <div className="oa-auth-owner-bar">
                <span className="oa-auth-owner-note">
                  👁️ ផ្ទាំងសម្ងាត់ផ្ដាច់មុខ Owner (Admin មិនដឹង និងមិនឃើញទេ)
                </span>
                <button
                  type="button"
                  className="oa-auth-mini-btn"
                  onClick={loadOwnerTelemetry}
                  disabled={telemetryLoading}
                >
                  <RefreshCw size={13} />
                  <span>ទាញថ្មី</span>
                </button>
              </div>

              {telemetryError && <div className="oa-auth-alert oa-is-error">{telemetryError}</div>}

              {telemetryLoading && !telemetry ? (
                <div className="oa-auth-empty">កំពុងទាញទិន្នន័យសកម្មភាព...</div>
              ) : telemetry ? (
                <>
                  <div className="oa-owner-kpi-grid">
                    <div className="oa-owner-kpi">
                      <span>👁️ ចូលមើលសរុប</span>
                      <strong>{toKhmerDigits(telemetry.visitors?.totalViews || 0)}</strong>
                      <small>
                        📱 {toKhmerDigits(telemetry.visitors?.mobileViews || 0)} • 💻{' '}
                        {toKhmerDigits(telemetry.visitors?.desktopViews || 0)}
                      </small>
                    </div>
                    <div className="oa-owner-kpi">
                      <span>👤 អ្នកចូលមើលផ្សេងគ្នា</span>
                      <strong>{toKhmerDigits(telemetry.visitors?.uniqueVisitors || 0)}</strong>
                      <small>ថ្ងៃនេះ៖ {toKhmerDigits(telemetry.visitors?.todayViews || 0)} ដង</small>
                    </div>
                    <div className="oa-owner-kpi">
                      <span>🛡️ ចំនួន Admin</span>
                      <strong>{toKhmerDigits(telemetry.teamCounts?.totalAdmins || 0)} នាក់</strong>
                      <small>គណនីគ្រប់គ្រង</small>
                    </div>
                    <div className="oa-owner-kpi">
                      <span>📝 ចំនួន Assistant</span>
                      <strong>{toKhmerDigits(telemetry.teamCounts?.totalAssistants || 0)} នាក់</strong>
                      <small>ជំនួយការសប្បុរសជន</small>
                    </div>
                  </div>

                  <div className="oa-auth-subbox">
                    <h4 className="oa-auth-subbox-title">👥 សមាជិក និងពេលចូលប្រើចុងក្រោយ</h4>
                    <div className="oa-owner-mini-list">
                      {[...(telemetry.teamCounts?.admins || []), ...(telemetry.teamCounts?.assistants || [])].map(
                        (u) => (
                          <div key={u.id} className="oa-owner-mini-row">
                            <div>
                              <strong>{u.displayName}</strong> (@{u.username}){' '}
                              <span className={`oa-auth-member-badge oa-role-${u.role}`}>
                                {u.isPrimaryAdmin ? 'Admin ទី ១' : u.role === 'admin' ? 'Admin' : 'Assistant'}
                              </span>
                            </div>
                            <span className="oa-owner-time">ចូលចុងក្រោយ៖ {formatKhmerDateTime(u.lastLoginAt)}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div className="oa-auth-subbox">
                    <h4 className="oa-auth-subbox-title">📋 កំណត់ត្រាសកម្មភាពថ្មីៗ</h4>
                    <div className="oa-owner-log-list">
                      {(telemetry.recentActivities || []).length === 0 ? (
                        <div className="oa-auth-empty">មិនទាន់មានសកម្មភាពទេ</div>
                      ) : (
                        telemetry.recentActivities.map((log) => (
                          <div key={log.id} className="oa-owner-log-row">
                            <div className="oa-owner-log-head">
                              <strong>@{log.actorUsername}</strong>
                              <span className={`oa-auth-member-badge oa-role-${log.actorRole}`}>
                                {log.actorRole}
                              </span>
                              <span className="oa-owner-log-act">{getActionLabelKh(log.action)}</span>
                              <span className="oa-owner-time">{formatKhmerDateTime(log.createdAt)}</span>
                            </div>
                            {log.detail && <div className="oa-owner-log-detail">{log.detail}</div>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

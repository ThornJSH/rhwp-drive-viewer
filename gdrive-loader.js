/**
 * rHWP Google Drive Loader (View & Edit)
 * 구글 드라이브 "연결할 앱" 파라미터를 처리하고 파일 읽기/저장 기능을 제공합니다.
 */

// ── 설정 (사용자 정보로 교체 필요) ──
const CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'YOUR_GOOGLE_API_KEY';
const SCOPES = 'https://www.googleapis.com/auth/drive.file'; // 저장 권한을 위해 drive.file 필요
// ──────────────────────────────────────

let gapiInited = false;
let gisInited = false;
let currentFileId = null;
let currentFileName = 'document.hwp';

/** GAPI 클라이언트 초기화 */
async function initializeGapiClient() {
    await gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
    });
    gapiInited = true;
    checkAuthAndLoad();
}

/** GIS 초기화 */
function gisLoaded() {
    window.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '',
    });
    gisInited = true;
    checkAuthAndLoad();
}

/** 드라이브에 파일 저장 (덮어쓰기) */
async function saveToDrive(blob) {
    if (!currentFileId) {
        alert('저장할 원본 파일 정보가 없습니다.');
        return;
    }

    console.log('[rHWP] Saving to Drive, FileID:', currentFileId);
    try {
        const token = gapi.client.getToken();
        if (!token) {
            alert('인증 만료됨. 다시 로그인해 주세요.');
            return;
        }

        // 파일 데이터 업로드 (multipart/related 혹은 단순 media)
        // 여기서는 가장 간단한 media 업로드 방식 사용
        const url = `https://www.googleapis.com/upload/drive/v3/files/${currentFileId}?uploadType=media`;
        const response = await fetch(url, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token.access_token}`,
                'Content-Type': 'application/x-hwp',
            },
            body: blob
        });

        if (response.ok) {
            console.log('[rHWP] Save successful');
            alert('구글 드라이브에 성공적으로 저장되었습니다.');
        } else {
            const err = await response.json();
            throw new Error(err.error.message || '업로드 실패');
        }
    } catch (err) {
        console.error('[rHWP] Save error:', err);
        alert('저장 중 오류가 발생했습니다: ' + err.message);
    }
}

/** 드라이브에서 파일 다운로드 */
async function downloadFromDrive(fileId) {
    currentFileId = fileId;
    console.log('[rHWP] Downloading file:', fileId);
    try {
        const response = await gapi.client.drive.files.get({
            fileId: fileId,
            alt: 'media',
        });
        
        const blob = new Blob([new Uint8Array(response.body.length).map((_, i) => response.body.charCodeAt(i))], { type: 'application/x-hwp' });
        const metadata = await gapi.client.drive.files.get({ fileId: fileId });
        currentFileName = metadata.result.name;
        
        const file = new File([blob], currentFileName, { type: 'application/x-hwp' });
        injectFileToViewer(file);
        
    } catch (err) {
        console.error('[rHWP] Drive download error:', err);
        alert('드라이브에서 파일을 가져오는데 실패했습니다: ' + err.message);
    }
}

/** 뷰어에 파일 주입 */
function injectFileToViewer(file) {
    const fileInput = document.getElementById('file-input');
    if (fileInput) {
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        
        // 브릿지 설정: 저장 버튼 가로채기
        setupSaveBridge();
    } else {
        setTimeout(() => injectFileToViewer(file), 500);
    }
}

/** 저장 명령 가로채기 및 연동 */
function setupSaveBridge() {
    // 1. 저장 버튼 활성화
    const saveBtn = document.querySelector('[data-cmd="file:save"]');
    if (saveBtn) {
        saveBtn.classList.remove('disabled');
        // 기존 클릭 이벤트 방해하지 않기 위해 capture 단계에서 처리하거나,
        // rhwp-studio가 사용하는 showSaveFilePicker를 오버라이드합니다.
    }

    // 2. File System Access API 오버라이드 (가장 확실한 방법)
    window.showSaveFilePicker = async function(options) {
        return {
            createWritable: async function() {
                return {
                    write: async function(blob) {
                        return saveToDrive(blob);
                    },
                    close: async function() { return Promise.resolve(); }
                };
            },
            name: currentFileName
        };
    };
    
    console.log('[rHWP] Save bridge established');
}

/** 드라이브 앱 파라미터 체크 */
async function checkAuthAndLoad() {
    if (!gapiInited || !gisInited) return;

    const urlParams = new URLSearchParams(window.location.search);
    const stateStr = urlParams.get('state');
    if (!stateStr) return;

    try {
        const state = JSON.parse(stateStr);
        if (state.action === 'open' && state.ids && state.ids.length > 0) {
            const fileId = state.ids[0];
            
            window.tokenClient.callback = async (resp) => {
                if (resp.error) throw resp;
                await downloadFromDrive(fileId);
            };
            
            if (gapi.client.getToken() === null) {
                window.tokenClient.requestAccessToken({ prompt: 'consent' });
            } else {
                window.tokenClient.requestAccessToken({ prompt: '' });
            }
        }
    } catch (e) {
        console.error('[rHWP] Failed to parse state:', e);
    }
}

window.gapiLoaded = () => gapi.load('client', initializeGapiClient);
window.gisLoaded = gisLoaded;

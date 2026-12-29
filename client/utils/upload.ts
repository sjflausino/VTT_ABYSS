export const API_BASE_URL =
  window.location.protocol === 'file:' || window.location.port === '5173'
    ? 'http://localhost:3000'
    : window.location.origin;

/**
 * Faz upload de um arquivo ou Data URL (Base64) para o servidor,
 * salvando no disco físico em /uploads e retornando uma URL leve e persistente.
 */
export const uploadImage = async (fileOrDataUrl: File | string): Promise<string> => {
  try {
    let dataUrl: string;

    if (typeof fileOrDataUrl === 'string') {
      dataUrl = fileOrDataUrl;
    } else {
      dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(fileOrDataUrl);
      });
    }

    // Se já for uma URL estática ou remota, não precisa reprocessar
    if (!dataUrl.startsWith('data:')) {
      return dataUrl;
    }

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataUrl }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.url) {
        return data.url;
      }
    }

    return dataUrl;
  } catch (error) {
    console.error('[UPLOAD CLIENT] Falha no upload para o servidor:', error);
    return typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '';
  }
};

/* 대시보드 결과 영역을 PNG 이미지와 PDF로 저장합니다. */
(() => {
  const pdfButton = document.getElementById('exportPdf');
  const imageButton = document.getElementById('exportImage');
  if (!pdfButton || !imageButton) return;
  const buttons = [pdfButton, imageButton];

  const fileName = (extension) => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    const date = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    return 'markethub-' + date + '.' + extension;
  };

  const download = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const capture = async () => {
    if (!window.htmlToImage) throw new Error('html-to-image를 불러오지 못했습니다.');
    const target = document.querySelector('.layout');
    if (!target) throw new Error('캡처할 대시보드 영역을 찾지 못했습니다.');
    const height = target.scrollHeight;
    const scale = height > 6000 ? 1 : 1.5;
    return window.htmlToImage.toCanvas(target, {
      backgroundColor: '#f6f7fb',
      pixelRatio: scale, skipFonts: true, cacheBust: false,
      useCORS: true,
      logging: false,
      windowWidth: document.documentElement.clientWidth,
      onclone: (cloned) => {
        cloned.querySelectorAll('*').forEach((element) => {
          const style = cloned.defaultView.getComputedStyle(element);
          if (style.position === 'sticky') element.style.position = 'static';
          element.style.animation = 'none';
          element.style.transition = 'none';
        });
      },
    });
  };

  const saveImage = async () => {
    const canvas = await capture();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('이미지 파일을 만들지 못했습니다.');
    download(blob, fileName('png'));
  };

  const savePdf = async () => {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('jsPDF를 불러오지 못했습니다.');
    const canvas = await capture();
    const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const margin = 8;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imageWidth = pageWidth - margin * 2;
    const imageHeight = pageHeight - margin * 2;
    const sliceHeight = Math.floor(canvas.width * imageHeight / imageWidth);
    let offset = 0;
    let firstPage = true;
    while (offset < canvas.height) {
      const currentHeight = Math.min(sliceHeight, canvas.height - offset);
      const page = document.createElement('canvas');
      page.width = canvas.width;
      page.height = currentHeight;
      const context = page.getContext('2d');
      context.fillStyle = '#f6f7fb';
      context.fillRect(0, 0, page.width, page.height);
      context.drawImage(canvas, 0, offset, canvas.width, currentHeight, 0, 0, canvas.width, currentHeight);
      if (!firstPage) pdf.addPage();
      const renderedHeight = imageWidth * currentHeight / canvas.width;
      pdf.addImage(page.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, imageWidth, renderedHeight);
      firstPage = false;
      offset += currentHeight;
    }
    pdf.save(fileName('pdf'));
  };

  const run = async (button, task) => {
    const original = button.innerHTML;
    buttons.forEach((item) => { item.disabled = true; });
    button.textContent = '저장 중...';
    button.setAttribute('aria-busy', 'true');
    try {
      await task();
    } catch (error) {
      console.error(error);
      window.alert('저장에 실패했어요. 잠시 후 다시 시도해 주세요. (' + (error && error.message ? error.message : error) + ')');
    } finally {
      button.innerHTML = original;
      button.removeAttribute('aria-busy');
      buttons.forEach((item) => { item.disabled = false; });
    }
  };

  imageButton.addEventListener('click', () => run(imageButton, saveImage));
  pdfButton.addEventListener('click', () => run(pdfButton, savePdf));
})();

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('conversionForm');
  const numberInput = document.getElementById('number_input');
  const loadingDiv = document.getElementById('loading');
  const errorDiv = document.getElementById('error');
  const resultDiv = document.getElementById('conversion_result');

  form.addEventListener('submit', e => {
    e.preventDefault();

    errorDiv.style.display = 'none';
    resultDiv.textContent = '';
    loadingDiv.style.display = 'flex';

    const number = numberInput.value.trim();
    if (!number) {
      loadingDiv.style.display = 'none';
      showError('Please enter a number.');
      return;
    }

    const conversionType = form.conversionType.value;

    // Prepare SOAP body
    const paramName = conversionType === 'NumberToWords' ? 'ubiNum' : 'dNum';

    const soapRequest =
      `<?xml version="1.0" encoding="utf-8"?>
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <${conversionType} xmlns="http://www.dataaccess.com/webservicesserver/">
            <${paramName}>${number}</${paramName}>
          </${conversionType}>
        </soap:Body>
      </soap:Envelope>`;

    fetch('https://proxy.cors.sh/https://www.dataaccess.com/webservicesserver/numberconversion.wso', {
      method: 'POST',
      headers: {
        'x-cors-api-key': 'temp_787de2ca4e4883830584ca929a2f3fe3',
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': `http://www.dataaccess.com/webservicesserver/${conversionType}`
      },
      body: soapRequest
    })
      .then(response => {
        if (!response.ok) throw new Error(`Network error: ${response.status}`);
        return response.text();
      })
      .then(str => {
        loadingDiv.style.display = 'none';
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(str, 'text/xml');

        const resultTagName = conversionType + 'Result';
        const resultNode = xmlDoc.getElementsByTagName(resultTagName)[0] || xmlDoc.getElementsByTagName(`m:${resultTagName}`)[0];

        if (resultNode && resultNode.textContent.trim()) {
          const rawText = resultNode.textContent.trim();
          // Capitalize first letter, lower case rest
          const formatted = rawText.charAt(0).toUpperCase() + rawText.slice(1).toLowerCase();
          resultDiv.textContent = formatted;
        } else {
          showError('No valid result found. Please check your input.');
        }
      })
      .catch(err => {
        loadingDiv.style.display = 'none';
        showError('Error: Unable to reach the service.');
        console.error(err);
      });
  });

  function showError(message) {
    errorDiv.style.display = 'block';
    errorDiv.textContent = message;
    resultDiv.textContent = '';
  }
});

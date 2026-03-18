// Сгенерено deepseek.com
(function() {
    const domains = new Set();
    const results = []; // Массив для итогового JSON

    // 1. Сбор доменов
    performance.getEntriesByType('resource').forEach(entry => {
        if (entry.name) {
            try { domains.add(new URL(entry.name).hostname); } catch (e) {}
        }
    });

    const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach(entry => {
            if (entry.name) {
                try { domains.add(new URL(entry.name).hostname); } catch (e) {}
            }
        });
    });
    observer.observe({ entryTypes: ['resource'] });

    console.log('✅ Сбор доменов запущен. Взаимодействуйте с приложением, затем введите getIPsForAmnezia()');

    // 2. Функция для получения IP и генерации JSON
    window.getIPsForAmnezia = async function() {
        console.log('🔄 Начинаю резолвинг IP для', domains.size, 'доменов...');
        const domainList = Array.from(domains).sort();

        for (const domain of domainList) {
            try {
                // Используем Google DNS over HTTPS (DoH) для получения IP
                const response = await fetch(`https://dns.google/resolve?name=${domain}&type=A`);
                const data = await response.json();
                if (data.Answer) {
                    // Amnezia в JSON ожидает объект с полями name и ip
                    // IP может быть пустым, если не нашли, но мы его заполним
                    const ips = data.Answer.filter(record => record.type === 1).map(record => record.data);
                    if (ips.length > 0) {
                        results.push({
                            hostname: domain,
                            ip: ips.join(', ') // Сохраняем все IP через запятую (или можно брать только первый)
                        });
                        console.log(`  ✅ ${domain} -> ${ips.join(', ')}`);
                    } else {
                        results.push({ hostname: domain, ip: '' });
                        console.log(`  ⚠️ ${domain} -> нет A-записи`);
                    }
                } else {
                    results.push({ hostname: domain, ip: '' });
                    console.log(`  ⚠️ ${domain} -> нет ответа`);
                }
            } catch (e) {
                results.push({ hostname: domain, ip: '' });
                console.warn(`  ❌ Ошибка резолвинга ${domain}:`, e);
            }
            // Небольшая задержка, чтобы не заблокировали за слишком частые запросы
            await new Promise(r => setTimeout(r, 100));
        }

        // 3. Создаём и скачиваем JSON-файл
        const jsonContent = JSON.stringify(results, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'amnezia-sites.json'; // Имя файла для импорта
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log(`🎉 Готово! Файл 'amnezia-sites.json' содержит ${results.length} записей. Импортируйте его в Amnezia.`);
        return results;
    };
})();
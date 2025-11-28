const isMobile = window.innerWidth <= 768;
const isSmallMobile = window.innerWidth <= 480;

const commonChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: isMobile ? 1.5 : 2,
    plugins: {
        legend: {
            display: true,
            position: 'top',
            labels: {
                font: {
                    size: isMobile ? 12 : 14
                },
                padding: isMobile ? 10 : 15
            }
        },
        tooltip: {
            enabled: true,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: isMobile ? 8 : 12,
            titleFont: {
                size: isMobile ? 12 : 14
            },
            bodyFont: {
                size: isMobile ? 11 : 13
            }
        }
    },
    scales: {
        y: {
            ticks: {
                font: {
                    size: isMobile ? 10 : 12
                }
            }
        },
        x: {
            ticks: {
                font: {
                    size: isMobile ? 10 : 12
                },
                maxRotation: isMobile ? 45 : 0,
                minRotation: isMobile ? 45 : 0
            }
        }
    }
};

// gráficas
const tempCtx = document.getElementById('tempChart').getContext('2d');
const humCtx = document.getElementById('humChart').getContext('2d');

const tempChart = new Chart(tempCtx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Temperatura (°C)',
            data: [],
            borderColor: '#e74c3c',
            backgroundColor: 'rgba(231, 76, 60, 0.1)',
            borderWidth: isMobile ? 2.5 : 3,
            fill: true,
            tension: 0.4,
            pointRadius: isMobile ? 3 : 4,
            pointHoverRadius: isMobile ? 5 : 6
        }]
    },
    options: {
        ...commonChartOptions,
        scales: {
            ...commonChartOptions.scales,
            y: {
                ...commonChartOptions.scales.y,
                beginAtZero: false,
                title: {
                    display: true,
                    text: 'Temperatura (°C)',
                    font: {
                        size: isMobile ? 11 : 13
                    }
                }
            },
            x: {
                ...commonChartOptions.scales.x,
                title: {
                    display: true,
                    text: 'Tiempo',
                    font: {
                        size: isMobile ? 11 : 13
                    }
                }
            }
        }
    }
});

const humChart = new Chart(humCtx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Humedad (%)',
            data: [],
            borderColor: '#3498db',
            backgroundColor: 'rgba(52, 152, 219, 0.1)',
            borderWidth: isMobile ? 2.5 : 3,
            fill: true,
            tension: 0.4,
            pointRadius: isMobile ? 3 : 4,
            pointHoverRadius: isMobile ? 5 : 6
        }]
    },
    options: {
        ...commonChartOptions,
        scales: {
            ...commonChartOptions.scales,
            y: {
                ...commonChartOptions.scales.y,
                beginAtZero: true,
                max: 100,
                title: {
                    display: true,
                    text: 'Humedad (%)',
                    font: {
                        size: isMobile ? 11 : 13
                    }
                }
            },
            x: {
                ...commonChartOptions.scales.x,
                title: {
                    display: true,
                    text: 'Tiempo',
                    font: {
                        size: isMobile ? 11 : 13
                    }
                }
            }
        }
    }
});

window.addEventListener('resize', () => {
    tempChart.resize();
    humChart.resize();
});

// consejos
function getAdvice(temperatura, humedad) {
    let advice = '';
    let icon = '🌱';

    if (temperatura < 15) {
        advice += '❄️ La temperatura está muy baja. Considera mover la planta a un lugar más cálido o protegerla del frío. ';
        icon = '❄️';
    } else if (temperatura >= 15 && temperatura < 20) {
        advice += '🌡️ La temperatura está un poco baja. La mayoría de plantas prefieren temperaturas entre 20-25°C. ';
    } else if (temperatura >= 20 && temperatura <= 25) {
        advice += '✅ La temperatura es ideal para la mayoría de plantas. ';
        icon = '✅';
    } else if (temperatura > 25 && temperatura <= 30) {
        advice += '🌡️ La temperatura está un poco alta. Asegúrate de que la planta tenga suficiente agua. ';
    } else {
        advice += '🔥 La temperatura está muy alta. Riega más frecuentemente y considera mover la planta a un lugar más fresco. ';
        icon = '🔥';
    }

    if (humedad < 30) {
        advice += '💧 La humedad del suelo está muy baja. ¡Riega tu planta urgentemente! ';
        icon = '💧';
    } else if (humedad >= 30 && humedad < 40) {
        advice += '💧 La humedad está baja. Es momento de regar tu planta. ';
    } else if (humedad >= 40 && humedad <= 70) {
        advice += '✅ El nivel de humedad es adecuado. Mantén este nivel para un crecimiento saludable. ';
        if (icon === '🌱') icon = '✅';
    } else if (humedad > 70 && humedad <= 85) {
        advice += '💧 La humedad está alta. No riegues hasta que baje un poco. ';
    } else {
        advice += '⚠️ La humedad está muy alta. El exceso de agua puede pudrir las raíces. Deja que la tierra se seque. ';
        icon = '⚠️';
    }

    if (temperatura >= 20 && temperatura <= 25 && humedad >= 40 && humedad <= 70) {
        advice = '✨ ¡Perfecto! Tu planta está en condiciones ideales. La temperatura y humedad son óptimas para un crecimiento saludable. ';
        icon = '✨';
    }

    return { text: advice, icon: icon };
}

// actualizar UI
function updateUI(data) {
    document.getElementById('currentTemp').textContent = data.temperatura.toFixed(1);
    document.getElementById('currentHum').textContent = data.humedad.toFixed(1);
    document.getElementById('lastUpdate').textContent = data.time;

    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    statusDot.classList.add('active');
    statusText.textContent = 'Conectado';

    const advice = getAdvice(data.temperatura, data.humedad);
    document.getElementById('adviceText').textContent = advice.text;
    document.querySelector('.advice-icon').textContent = advice.icon;
}

// cargar datos históricos
async function loadHistoricalData() {
    try {
        const response = await fetch('/api/data');
        const data = await response.json();
        
        if (data.length > 0) {
            const labels = data.map(d => d.time);
            const temps = data.map(d => d.temperatura);
            const hums = data.map(d => d.humedad);

            tempChart.data.labels = labels;
            tempChart.data.datasets[0].data = temps;
            tempChart.update();

            humChart.data.labels = labels;
            humChart.data.datasets[0].data = hums;
            humChart.update();

            updateUI(data[data.length - 1]);
        }
    } catch (error) {
        console.error('Error cargando datos históricos:', error);
    }
}

// obtener ultimo dato
async function fetchLatestData() {
    try {
        const response = await fetch('/api/latest');
        const data = await response.json();
        
        if (data) {
            const timeLabel = data.time;
            
            tempChart.data.labels.push(timeLabel);
            tempChart.data.datasets[0].data.push(data.temperatura);
            
            humChart.data.labels.push(timeLabel);
            humChart.data.datasets[0].data.push(data.humedad);

            // mantener últimos 20
            if (tempChart.data.labels.length > 20) {
                tempChart.data.labels.shift();
                tempChart.data.datasets[0].data.shift();
                humChart.data.labels.shift();
                humChart.data.datasets[0].data.shift();
            }

            tempChart.update('none');
            humChart.update('none');

            updateUI(data);
        }
    } catch (error) {
        console.error('Error obteniendo datos:', error);
    }
}

loadHistoricalData();
// actualizar cada 5s
setInterval(fetchLatestData, 5000);


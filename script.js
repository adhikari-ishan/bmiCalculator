document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const bmiForm = document.getElementById('bmiForm');
    const weightInput = document.getElementById('weight');
    const weightRange = document.getElementById('weightRange');
    const heightInput = document.getElementById('height');
    const heightRange = document.getElementById('heightRange');
    const submitBtn = document.getElementById('submitBtn');
    const resultsContainer = document.getElementById('results');
    const bmiOutput = document.getElementById('bmiOutput');
    const categoryOutput = document.getElementById('categoryOutput');
    const bmiIndicator = document.getElementById('bmiIndicator');
    const healthTips = document.getElementById('healthTips');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const weightUnitLabel = document.getElementById('weightUnit');
    const heightUnitLabel = document.getElementById('heightUnit');
    const metricBtn = document.getElementById('metricBtn');
    const imperialBtn = document.getElementById('imperialBtn');
    const bmiCard = document.getElementById('bmiCard');

    let currentUnit = 'metric'; // metric (kg/cm) or imperial (lbs/in)

    // Load initial data from localStorage
    const savedData = JSON.parse(localStorage.getItem('bmiData')) || { weight: 70, height: 170, gender: 'male', theme: 'light' };
    
    // Theme Logic
    const setTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Replace icon element to allow Lucide to re-render
        const newIcon = document.createElement('i');
        newIcon.id = 'themeIcon';
        newIcon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
        themeIcon.replaceWith(newIcon);
        
        // Update the reference
        const updatedIcon = document.getElementById('themeIcon');
        lucide.createIcons();
    };

    setTheme(localStorage.getItem('theme') || 'light');

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });

    // Unit Toggle Logic
    const updateUnits = (unit) => {
        currentUnit = unit;
        metricBtn.classList.toggle('active', unit === 'metric');
        imperialBtn.classList.toggle('active', unit === 'imperial');

        if (unit === 'imperial') {
            weightUnitLabel.textContent = 'lbs';
            heightUnitLabel.textContent = 'in';
            // Conversion roughly for UI ranges
            weightInput.min = 45; weightInput.max = 660;
            weightRange.min = 45; weightRange.max = 660;
            heightInput.min = 20; heightInput.max = 100;
            heightRange.min = 20; heightRange.max = 100;
            
            // Convert current values to imperial
            weightInput.value = Math.round(weightInput.value * 2.20462);
            heightInput.value = Math.round(heightInput.value * 0.393701);
        } else {
            weightUnitLabel.textContent = 'kg';
            heightUnitLabel.textContent = 'cm';
            weightInput.min = 20; weightInput.max = 300;
            weightRange.min = 20; weightRange.max = 300;
            heightInput.min = 50; heightInput.max = 250;
            heightRange.min = 50; heightRange.max = 250;

            // Convert current values back to metric
            weightInput.value = Math.round(weightInput.value / 2.20462);
            heightInput.value = Math.round(heightInput.value / 0.393701);
        }
        syncInputs(weightInput, weightRange);
        syncInputs(heightInput, heightRange);
        validateForm();
    };

    metricBtn.addEventListener('click', () => updateUnits('metric'));
    imperialBtn.addEventListener('click', () => updateUnits('imperial'));

    // Input Sync & Validation
    const syncInputs = (numInput, rangeInput) => {
        rangeInput.value = numInput.value;
    };

    const ageInput = document.getElementById('age');
    const validateForm = () => {
        const h = parseFloat(heightInput.value);
        const w = parseFloat(weightInput.value);
        const a = parseFloat(ageInput.value);
        
        const hValid = h >= heightInput.min && h <= heightInput.max;
        const wValid = w >= weightInput.min && w <= weightInput.max;
        const aValid = isNaN(a) || (a >= 1 && a <= 120);

        document.getElementById('heightError').classList.toggle('visible', !hValid && h !== 0 && !isNaN(h));
        document.getElementById('weightError').classList.toggle('visible', !wValid && w !== 0 && !isNaN(w));
        document.getElementById('ageError').classList.toggle('visible', !aValid && ageInput.value !== '');
        
        heightInput.classList.toggle('invalid', !hValid && h !== 0 && !isNaN(h));
        weightInput.classList.toggle('invalid', !wValid && w !== 0 && !isNaN(w));
        ageInput.classList.toggle('invalid', !aValid && ageInput.value !== '');

        submitBtn.disabled = !(hValid && wValid && aValid);
    };

    [weightInput, heightInput, ageInput].forEach(input => {
        input.addEventListener('input', () => {
            const range = input.id === 'weight' ? weightRange : (input.id === 'height' ? heightRange : null);
            if (range) range.value = input.value;
            validateForm();
        });
    });

    [weightRange, heightRange].forEach(range => {
        range.addEventListener('input', () => {
            const num = range.id === 'weightRange' ? weightInput : heightInput;
            num.value = range.value;
            validateForm();
        });
    });

    // BMI Categories & Tips
    const getBmiData = (bmi) => {
        if (bmi < 18.5) return { category: 'Underweight', color: 'var(--accent-yellow)', pos: '10%', tip: 'Consider speaking with a practitioner to see if your BMI is related to your health.' };
        if (bmi < 25) return { category: 'Normal Weight', color: 'var(--accent-green)', pos: '40%', tip: 'Great job! Keep maintaining a balanced diet and regular physical activity.' };
        if (bmi < 30) return { category: 'Overweight', color: 'var(--accent-yellow)', pos: '65%', tip: 'Aim for a healthy lifestyle with nutritious food and regular exercise.' };
        return { category: 'Obese', color: 'var(--accent-red)', pos: '90%', tip: 'It is recommended to seek medical advice to discuss health risks and management.' };
    };

    // Calculate Action
    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = (progress * (end - start) + start).toFixed(1);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    };

    submitBtn.addEventListener('click', () => {
        if (submitBtn.disabled) {
            bmiCard.classList.add('shake');
            setTimeout(() => bmiCard.classList.remove('shake'), 400);
            return;
        }

        let h = parseFloat(heightInput.value);
        let w = parseFloat(weightInput.value);

        // Convert to metric for calculation if needed
        if (currentUnit === 'imperial') {
            h = h * 2.54; // in to cm
            w = w * 0.453592; // lbs to kg
        }

        const bmi = w / ((h / 100) ** 2);
        const data = getBmiData(bmi);

        // UI Updates
        resultsContainer.style.display = 'block';
        animateValue(bmiOutput, 0, bmi, 500);
        categoryOutput.textContent = data.category;
        categoryOutput.style.color = data.color;
        bmiIndicator.style.left = data.pos;
        healthTips.textContent = data.tip;

        // Scroll to results on mobile
        resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Save state
        localStorage.setItem('bmiData', JSON.stringify({
            weight: weightInput.value,
            height: heightInput.value,
            unit: currentUnit
        }));
    });

    // Initial state
    weightInput.value = savedData.weight;
    heightInput.value = savedData.height;
    weightRange.value = savedData.weight;
    heightRange.value = savedData.height;
    validateForm();
});
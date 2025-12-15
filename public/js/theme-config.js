tailwind.config = {
    theme: {
        extend: {
            colors: {
                primary: '#FFD600', // Bright Electric Yellow (Sharper)
                secondary: '#0F172A', // Deep Slate
                accent: '#4F46E5', // Indigo-600 (Vibrant Contrast)
                surface: '#F8FAFC', // Slate-50
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                }
            },
            animation: {
                'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
                'float': 'float 6s ease-in-out infinite',
            }
        }
    }
}

const Toast = {
    init() {
        this.container = document.createElement('div');
        this.container.id = 'toast-container';
        this.container.className = 'fixed top-4 right-4 z-50 flex flex-col gap-2';
        document.body.appendChild(this.container);

        // Add styles if not present (using Tailwind classes mostly, but some animation needed)
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            .toast-enter { animation: slideIn 0.3s ease-out forwards; }
            .toast-exit { animation: fadeOut 0.3s ease-in forwards; }
        `;
        document.head.appendChild(style);
    },

    show(message, type = 'success') {
        if (!this.container) this.init();

        const toast = document.createElement('div');

        // Colors
        let bgClass = 'bg-white border-l-4 border-green-500';
        let textClass = 'text-gray-800';
        let icon = '<svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';

        if (type === 'error') {
            bgClass = 'bg-white border-l-4 border-red-500';
            icon = '<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
        }

        toast.className = `${bgClass} shadow-lg rounded-r-lg p-4 flex items-center gap-3 min-w-[300px] transform transition-all duration-300 toast-enter`;

        toast.innerHTML = `
            ${icon}
            <div class="font-medium">${message}</div>
        `;

        this.container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.classList.remove('toast-enter');
            toast.classList.add('toast-exit');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }
};

// Auto init on load
document.addEventListener('DOMContentLoaded', () => Toast.init());

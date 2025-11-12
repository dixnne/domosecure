import React, { useState, useEffect } from 'react';
// We'll use lucide-react for icons, as it's a standard for modern React apps
// Added ArrowLeft, Check, Star, Zap, and X icons
import { 
    Shield, 
    Wifi, 
    Lock, 
    Home, 
    Smartphone, 
    Tv, 
    Camera, 
    Speaker, 
    Router, 
    Lightbulb, 
    ShieldAlert, 
    ShieldCheck, 
    ShieldOff,
    CheckCircle,
    AlertTriangle,
    XCircle,
    ChevronRight,
    Loader2,
    ArrowLeft,
    Check,
    Star,
    Zap,
    X
} from 'lucide-react';

// --- Mock Data ---
// (No changes to mock data in this step)
const mockScanResults = {
    securityScore: 65,
    risks: [
        {
            id: 1,
            name: "Cámara Sala",
            type: "Camera",
            risk: "critical",
            description: "Contraseña por defecto 'admin'.",
            solutionSteps: [
                { title: "Paso 1: Abre la app de tu cámara", description: "Busca la app del fabricante de tu cámara en tu teléfono (ej. 'Wyze', 'TP-Link Tapo')." },
                { title: "Paso 2: Ve a 'Configuración'", description: "Dentro de la app, selecciona la cámara que quieres arreglar y busca un ícono de engrane o 'Configuración'." },
                { title: "Paso 3: Busca 'Seguridad' o 'Cambiar Contraseña'", description: "En el menú de configuración, encuentra la opción para cambiar la contraseña del dispositivo." },
                { title: "Paso 4: Crea una contraseña segura", description: "Usa una contraseña larga (más de 12 caracteres) con mayúsculas, minúsculas, números y símbolos." }
            ]
        },
        {
            id: 2,
            name: "Smart TV LG",
            type: "Tv",
            risk: "critical",
            description: "Puerto 8080 abierto.",
            solutionSteps: [
                { title: "Paso 1: Accede al Menú del TV", description: "Usa tu control remoto para ir a 'Configuración' o 'Menú' en tu Smart TV." },
                { title: "Paso 2: Busca 'Red' o 'Conexión'", description: "Navega a las opciones de red avanzadas." },
                { title: "Paso 3: Desactiva 'Acceso Remoto' o 'IP Control'", description: "Busca una opción que permita el control del TV por la red y desactívala si no la usas." }
            ]
        },
        {
            id: 3,
            name: "Bocina Cocina",
            type: "Speaker",
            risk: "medium",
            description: "Firmware desactualizado.",
            solutionSteps: [
                { title: "Paso 1: Abre la app de tu bocina", description: "Abre la app con la que configuraste tu bocina (ej. 'Amazon Alexa', 'Google Home')." },
                { title: "Paso 2: Busca actualizaciones", description: "Ve a la configuración del dispositivo, usualmente hay una sección de 'Información del Dispositivo' o 'Actualización de Software'." },
                { title: "Paso 3: Instala la actualización", description: "Si hay una actualización disponible, presiona 'Instalar'." }
            ]
        },
    ],
    safe: [
        { id: 4, name: "iPhone de Ana", type: "Smartphone", risk: "safe", description: "Protegido" },
        { id: 5, name: "Router Principal", type: "Router", risk: "safe", description: "Protegido" },
        { id: 6, name: "Foco Recámara", type: "Lightbulb", risk: "safe", description: "Protegido" },
        { id: 7, name: "Google Home Mini", type: "Speaker", risk: "safe", description: "Protegido" },
        { id: 8, name: "Laptop de Trabajo", type: "Smartphone", risk: "safe", description: "Protegido" },
    ],
};

// --- Icon Mapping ---
const DeviceIcon = ({ type, className = "w-6 h-6" }) => {
    switch (type) {
        case "Camera": return <Camera className={className} />;
        case "Tv": return <Tv className={className} />;
        case "Speaker": return <Speaker className={className} />;
        case "Smartphone": return <Smartphone className={className} />;
        case "Router": return <Router className={className} />;
        case "Lightbulb": return <Lightbulb className={className} />;
        default: return <Smartphone className={className} />;
    }
};

// --- Main App Component ---
export default function App() {
    const [currentView, setCurrentView] = useState('onboarding');
    const [scanResults, setScanResults] = useState(null);
    const [selectedRiskId, setSelectedRiskId] = useState(null);
    const [hasSolvedFirstRisk, setHasSolvedFirstRisk] = useState(false);

    // This function simulates the scan
    const handleStartScan = () => {
        setCurrentView('scanning');
        setTimeout(() => {
            setScanResults(JSON.parse(JSON.stringify(mockScanResults)));
            setCurrentView('dashboardFull');
        }, 3000);
    };

    // --- Navigation Functions ---
    const handleSelectRisk = (riskId) => {
        setSelectedRiskId(riskId);
        setCurrentView('solving');
    };
    
    const handleBackToDashboard = () => {
        setCurrentView('dashboardFull');
        setSelectedRiskId(null);
    };

    // This function simulates fixing the risk
    const handleCompleteSolution = (riskId) => {
        const fixedRisk = scanResults.risks.find(r => r.id === riskId);
        if (!fixedRisk) return;

        const newRisks = scanResults.risks.filter(r => r.id !== riskId);
        const nowSafeDevice = { ...fixedRisk, risk: 'safe', description: 'Protegido' };
        const newSafeDevices = [...scanResults.safe, nowSafeDevice];
        const newScore = Math.min(100, scanResults.securityScore + (fixedRisk.risk === 'critical' ? 20 : 10));

        setScanResults({
            securityScore: newScore,
            risks: newRisks,
            safe: newSafeDevices,
        });

        if (!hasSolvedFirstRisk) {
            setHasSolvedFirstRisk(true);
            setCurrentView('premiumUpsell');
            setSelectedRiskId(null);
        } else {
            handleBackToDashboard();
        }
    };


    // This function renders the correct screen based on the state
    const renderCurrentView = () => {
        switch (currentView) {
            case 'onboarding':
                return <OnboardingScreen onComplete={() => setCurrentView('permissions')} />;
            case 'permissions':
                return <PermissionScreen onComplete={() => setCurrentView('dashboardEmpty')} />;
            case 'dashboardEmpty':
                return <DashboardEmpty onStartScan={handleStartScan} />;
            case 'scanning':
                return <ScanningScreen />;
            case 'dashboardFull':
                return <DashboardFull 
                            results={scanResults} 
                            onRescan={handleStartScan} 
                            onSelectRisk={handleSelectRisk} 
                            onNavigateToPremium={() => setCurrentView('premiumUpsell')}
                        />;
            case 'solving':
                const selectedRisk = scanResults.risks.find(r => r.id === selectedRiskId);
                return <SolvingScreen 
                            risk={selectedRisk} 
                            onBack={handleBackToDashboard} 
                            onComplete={handleCompleteSolution}
                        />;
            case 'premiumUpsell':
                return <PremiumUpsellScreen onBack={handleBackToDashboard} />;
            default:
                return <OnboardingScreen onComplete={() => setCurrentView('permissions')} />;
        }
    };

    return (
        // This is now the main container for the whole app
        // It's full screen on mobile and has a gray background on desktop
        <div className="font-sans bg-gray-100 min-h-screen">
            {renderCurrentView()}
        </div>
    );
}

// --- 1. Onboarding Screen ---
// This is now a centered modal on all screens
const OnboardingScreen = ({ onComplete }) => {
    const [slide, setSlide] = useState(0);

    const slides = [
        {
            icon: <Home className="w-24 h-24 text-blue-700" />,
            title: "Tu hogar es inteligente. ¿Pero es seguro?",
            text: "Los dispositivos como cámaras y bocinas pueden ser una puerta abierta para hackers.",
        },
        {
            icon: <Wifi className="w-24 h-24 text-blue-700" />,
            title: "Encuentra riesgos ocultos en 1 minuto.",
            text: "DomoSecure escanea tu red para encontrar vulnerabilidades que no puedes ver.",
        },
        {
            icon: <ShieldCheck className="w-24 h-24 text-green-500" />,
            title: "Te guiamos paso a paso para proteger a tu familia.",
            text: "No necesitas ser un experto. Te mostramos cómo solucionar cada problema.",
        },
    ];

    const currentSlide = slides[slide];

    const handleNext = () => {
        if (slide < slides.length - 1) {
            setSlide(slide + 1);
        } else {
            onComplete();
        }
    };

    return (
        // Centering wrapper
        <div className="flex items-center justify-center min-h-screen p-4">
            {/* Modal Card */}
            <div className="flex flex-col justify-between items-center bg-white rounded-2xl shadow-xl w-full max-w-md p-8 h-[700px] md:max-w-lg">
                <div className="flex-grow flex flex-col justify-center items-center">
                    <div className="mb-8">{currentSlide.icon}</div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">{currentSlide.title}</h2>
                    <p className="text-gray-600 text-lg text-center">{currentSlide.text}</p>
                </div>
                <div className="w-full">
                    <div className="flex justify-center mb-4">
                        {slides.map((_, i) => (
                            <div
                                key={i}
                                className={`w-3 h-3 rounded-full mx-1 ${i === slide ? 'bg-blue-700' : 'bg-gray-300'}`}
                            ></div>
                        ))}
                    </div>
                    <button
                        onClick={handleNext}
                        className="w-full bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg shadow-md hover:bg-blue-800 transition-colors"
                    >
                        {slide === slides.length - 1 ? "Comenzar" : "Siguiente"}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- 2. Permissions Screen ---
// This is now a centered modal on all screens
const PermissionScreen = ({ onComplete }) => {
    return (
        // Centering wrapper
        <div className="flex items-center justify-center min-h-screen p-4">
             {/* Modal Card */}
            <div className="flex flex-col justify-center items-center bg-gray-50 rounded-2xl shadow-xl w-full max-w-md p-8 h-[700px] md:max-w-lg text-center">
                <div className="mb-8">
                    <Lock className="w-24 h-24 text-blue-700" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Necesitamos permiso para escanear tu red</h2>
                <p className="text-gray-600 text-lg mb-8">
                    Para encontrar tus dispositivos (cámaras, bocinas, etc.), DomoSecure necesita permiso para ver tu red Wi-Fi local.
                </p>
                <p className="text-gray-600 text-lg font-bold">
                    Tu privacidad es nuestra prioridad:
                </p>
                <p className="text-gray-500 text-base mb-12">
                    Nunca vemos lo que haces en internet ni tu historial de navegación.
                </p>
                <button
                    onClick={onComplete}
                    className="w-full bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg shadow-md hover:bg-blue-800 transition-colors"
                >
                    Entendido, dar permiso
                </button>
            </div>
        </div>
    );
};

// --- 3. Dashboard (Empty) Screen ---
// This is a full-page view now
const DashboardEmpty = ({ onStartScan }) => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            {/* Centered Header for desktop */}
            <header className="p-6 bg-white shadow-sm">
                <div className="w-full max-w-7xl mx-auto">
                    <img src="https://i.ibb.co/L89B6sP/domosecure-logo-white.png" alt="DomoSecure Logo" className="h-10 w-10 p-2 rounded-lg bg-blue-700" />
                </div>
            </header>
            <div className="flex-grow flex flex-col justify-center items-center p-8 text-center">
                <ShieldOff className="w-32 h-32 text-gray-400 mb-6" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu hogar no ha sido analizado</h2>
                <p className="text-gray-600 text-lg mb-10">Presiona el botón para descubrir tus dispositivos y encontrar riesgos de seguridad.</p>
                <button
                    onClick={onStartScan}
                    className="bg-blue-700 text-white font-bold py-6 px-10 rounded-full text-xl shadow-lg hover:bg-blue-800 transition-colors animate-pulse"
                >
                    Escanear mi Hogar Ahora
                </button>
            </div>
        </div>
    );
};

// --- 4. Scanning Screen ---
// No changes, this is a full-screen loader which is fine
const ScanningScreen = () => {
    return (
        <div className="flex flex-col justify-center items-center min-h-screen p-8 text-center bg-blue-700 text-white">
            <Loader2 className="w-32 h-32 animate-spin mb-8" />
            <h2 className="text-4xl font-bold mb-4">Buscando dispositivos...</h2>
            <p className="text-lg text-blue-100">Analizando Cámara Sala...</p>
            <p className="text-lg text-blue-100">Verificando contraseñas...</p>
        </div>
    );
};

// --- 5. Dashboard (Full) Screen ---
// This is now the responsive dashboard
const DashboardFull = ({ results, onRescan, onSelectRisk, onNavigateToPremium }) => {
    if (!results) {
        return <DashboardEmpty onStartScan={onRescan} />;
    }

    const { securityScore, risks, safe } = results;

    const scoreColor = 
        securityScore > 80 ? "text-green-500" :
        securityScore > 60 ? "text-yellow-500" :
        "text-red-500";
    
    const criticalRisks = risks.filter(r => r.risk === 'critical');
    const mediumRisks = risks.filter(r => r.risk === 'medium');

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            {/* Centered Header for desktop, sticky for scrolling */}
            <header className="p-6 bg-white shadow-sm flex justify-center sticky top-0 z-10">
                <div className="w-full max-w-7xl flex justify-between items-center">
                    <img src="https://i.ibb.co/L89B6sP/domosecure-logo-white.png" alt="DomoSecure Logo" className="h-10 w-10 p-2 rounded-lg bg-blue-700" />
                    <button 
                        onClick={onRescan} 
                        className="bg-blue-100 text-blue-700 font-bold py-2 px-3 rounded-lg text-sm flex items-center hover:bg-blue-200 transition-colors">
                        <Loader2 className="w-4 h-4 mr-2" />
                        Re-escanear
                    </button>
                </div>
            </header>

            {/* Premium Banner, full width */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
                <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h4 className="font-bold flex items-center"><Star className="w-5 h-5 mr-1" /> Protección Premium</h4>
                        <p className="text-sm text-blue-100">Activa el monitoreo automático 24/7.</p>
                    </div>
                    <button 
                        onClick={onNavigateToPremium}
                        className="bg-white text-blue-700 font-bold py-2 px-4 rounded-lg text-sm shadow-md hover:bg-gray-100 flex-shrink-0"
                    >
                        Ver Planes
                    </button>
                </div>
            </div>

            {/* Content Area: This is now a responsive grid */}
            <div className="flex-grow p-4 md:p-6 overflow-y-auto">
                <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Col 1: Score Panel */}
                    <div className="bg-white p-6 rounded-lg shadow-md text-center lg:col-span-1">
                        <p className="text-sm font-medium text-gray-500">Puntaje de Seguridad</p>
                        <p className={`text-7xl font-bold ${scoreColor} my-2`}>{securityScore}<span className="text-4xl">/100</span></p>
                        <p className="text-lg text-gray-700">Encontramos {risks.length} {risks.length === 1 ? 'riesgo' : 'riesgos'} de seguridad.</p>
                    </div>

                    {/* Col 2: Risks */}
                    <div className="lg:col-span-2 space-y-6">
                        {criticalRisks.length > 0 && (
                            <div>
                                <h3 className="text-xl font-bold text-red-500 mb-3 flex items-center">
                                    <XCircle className="w-6 h-6 mr-2" />
                                    Riesgos Críticos ({criticalRisks.length})
                                </h3>
                                <div className="bg-white rounded-lg shadow-md divide-y divide-gray-200">
                                    {criticalRisks.map(device => (
                                        <RiskItem key={device.id} device={device} onClick={() => onSelectRisk(device.id)} />
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {mediumRisks.length > 0 && (
                            <div>
                                <h3 className="text-xl font-bold text-yellow-500 mb-3 flex items-center">
                                    <AlertTriangle className="w-6 h-6 mr-2" />
                                    Riesgos Medios ({mediumRisks.length})
                                </h3>
                                <div className="bg-white rounded-lg shadow-md divide-y divide-gray-200">
                                    {mediumRisks.map(device => (
                                        <RiskItem key={device.id} device={device} onClick={() => onSelectRisk(device.id)} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Col 3: Safe Devices (Full Width) */}
                    {safe.length > 0 && (
                        <div className="lg:col-span-3">
                            <h3 className="text-xl font-bold text-green-500 mb-3 flex items-center">
                                <CheckCircle className="w-6 h-6 mr-2" />
                                Dispositivos Seguros ({safe.length})
                            </h3>
                            <div className="bg-white rounded-lg shadow-md divide-y divide-gray-200">
                                {safe.map(device => (
                                    <div key={device.id} className="p-4 flex items-center">
                                        <DeviceIcon type={device.type} className="w-10 h-10 text-green-500 mr-4" />
                                        <div className="flex-grow">
                                            <p className="text-base font-semibold text-gray-900">{device.name}</p>
                                            <p className="text-sm text-green-500">{device.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- 6. Solving Screen ---
// This is now a full page view, but the content is centered on desktop
const SolvingScreen = ({ risk, onBack, onComplete }) => {
    if (!risk) return null; 

    const [currentStep, setCurrentStep] = useState(0);
    const totalSteps = risk.solutionSteps.length;
    const step = risk.solutionSteps[currentStep];

    const handleNextStep = () => {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onComplete(risk.id);
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const riskColor = risk.risk === 'critical' ? 'text-red-500' : 'text-yellow-500';

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            {/* Header with Back Button, centered on desktop */}
            <header className="p-4 bg-white shadow-sm flex justify-center sticky top-0 z-10">
                <div className="w-full max-w-3xl flex items-center">
                    <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200">
                        <ArrowLeft className="w-6 h-6 text-gray-700" />
                    </button>
                    <h2 className="text-xl font-bold text-gray-900 ml-4">Solucionar Riesgo</h2>
                </div>
            </header>

            {/* Risk Info: Centered on desktop */}
            <div className="p-6 bg-white border-b border-gray-200 md:max-w-3xl md:mx-auto md:mt-6 md:rounded-lg md:shadow-sm w-full">
                <div className="flex items-center mb-2">
                    <DeviceIcon type={risk.type} className={`w-10 h-10 ${riskColor} mr-4`} />
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{risk.name}</h3>
                        <p className={`text-base font-semibold ${riskColor}`}>
                            {risk.risk === 'critical' ? 'Riesgo Crítico' : 'Riesgo Medio'}
                        </p>
                    </div>
                </div>
                <p className="text-gray-600">{risk.description}</p>
            </div>

            {/* Steps Content: Centered on desktop */}
            <div className="flex-grow p-6 overflow-y-auto md:max-w-3xl md:mx-auto w-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Pasos para Solucionarlo</h3>
                    <span className="text-sm font-semibold text-gray-500">
                        Paso {currentStep + 1} de {totalSteps}
                    </span>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h4 className="text-xl font-bold text-blue-700 mb-3">{step.title}</h4>
                    <p className="text-gray-700 text-base">{step.description}</p>
                    {/* Placeholder for an image or GIF for the step */}
                    <div className="w-full h-32 md:h-48 bg-gray-200 rounded-md my-4 flex items-center justify-center">
                        <p className="text-gray-400">[Aquí iría una imagen o GIF]</p>
                    </div>
                </div>
            </div>

            {/* Footer Navigation: Centered on desktop */}
            <div className="p-6 bg-white border-t border-gray-200 flex gap-4 sticky bottom-0 z-10 md:max-w-3xl md:mx-auto md:w-full md:rounded-t-lg">
                {currentStep > 0 && (
                    <button
                        onClick={handlePrevStep}
                        className="w-1/2 bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        Anterior
                    </button>
                )}
                <button
                    onClick={handleNextStep}
                    className={`font-bold py-3 px-4 rounded-lg text-white transition-colors ${currentStep === totalSteps - 1 ? 'bg-green-500 hover:bg-green-600 w-full' : 'bg-blue-700 hover:bg-blue-800 w-full'}`}
                >
                    {currentStep === totalSteps - 1 ? (
                        <span className="flex items-center justify-center">
                            <Check className="w-5 h-5 mr-2" />
                            ¡Lo he completado!
                        </span>
                    ) : (
                        'Siguiente Paso'
                    )}
                </button>
            </div>
        </div>
    );
};

// --- 7. Premium Upsell Screen ---
// This is now a full page view, but the content is centered on desktop
const PremiumUpsellScreen = ({ onBack }) => {
    const features = [
        { icon: <ShieldCheck className="text-green-500" />, name: "Monitoreo automático 24/7" },
        { icon: <Zap className="text-yellow-500" />, name: "Alertas en tiempo real de nuevos dispositivos" },
        { icon: <ShieldAlert className="text-red-500" />, name: "Alertas de amenazas en tiempo real" },
        { icon: <CheckCircle className="text-green-500" />, name: "Reportes históricos de seguridad" },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-gray-100 relative">
            {/* Close Button: Always visible */}
            <button onClick={onBack} className="absolute top-4 right-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 z-10 md:top-6 md:right-6">
                <X className="w-6 h-6 text-gray-700" />
            </button>
            
            {/* Header */}
            <div className="pt-12 pb-8 text-center bg-gradient-to-r from-blue-700 to-blue-900 text-white md:rounded-t-lg md:max-w-2xl md:mx-auto md:w-full md:mt-8">
                <Star className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
                <h2 className="text-3xl font-bold mb-2">¡Bien hecho! Tu hogar es más seguro.</h2>
                <p className="text-lg text-blue-100 px-6">¿Quieres protección automática y total?</p>
            </div>

            {/* Content: Centered on desktop */}
            <div className="flex-grow p-6 overflow-y-auto w-full max-w-2xl mx-auto bg-white md:shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 text-center mb-6">Actualiza a DomoSecure Premium</h3>
                
                <div className="bg-white rounded-lg divide-y divide-gray-200 mb-6">
                    {features.map((feature, index) => (
                        <div key={index} className="p-4 flex items-center">
                            <div className="w-8 h-8 flex-shrink-0 mr-4">{feature.icon}</div>
                            <p className="text-base font-semibold text-gray-800">{feature.name}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer with Price: Centered on desktop */}
            <div className="p-6 bg-white border-t border-gray-200 shadow-inner w-full md:max-w-2xl md:mx-auto md:rounded-b-lg md:mb-8">
                <p className="text-center text-gray-600">Por solo</p>
                <p className="text-center text-4xl font-bold text-gray-900 mb-4">$99 MXN<span className="text-base font-normal text-gray-500">/mes</span></p>
                
                <button className="w-full bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg shadow-md hover:bg-blue-800 transition-colors mb-3">
                    Probar 14 días GRATIS
                </button>
                <button 
                    onClick={onBack}
                    className="w-full text-blue-700 font-bold py-3 px-4 rounded-lg text-base hover:bg-blue-50 transition-colors"
                >
                    Continuar con Gratis
                </button>
            </div>
        </div>
    );
};


// --- Helper Component for Risk Items ---
const RiskItem = ({ device, onClick }) => {
    const color = device.risk === 'critical' ? 'text-red-500' : 'text-yellow-500';
    return (
        <button onClick={onClick} className="w-full p-4 flex items-center text-left hover:bg-gray-50 transition-colors">
            <DeviceIcon type={device.type} className={`w-10 h-10 ${color} mr-4`} />
            <div className="flex-grow">
                <p className="text-base font-semibold text-gray-900">{device.name}</p>
                <p className={`text-sm ${color}`}>{device.description}</p>
            </div>
            <ChevronRight className="w-6 h-6 text-gray-400" />
        </button>
    );
};
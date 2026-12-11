import { Component } from "react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);

        this.state = {
            hasError: false,
        };
    }

    static getDerivedStateFromError() {
        return {
            hasError: true,
        };
    }

    componentDidCatch(error, info) {
        console.error("ErrorBoundary:", error);
        console.error(info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-gray-100">
                    <div className="rounded-2xl bg-white p-10 shadow-lg text-center">
                        <h1 className="text-3xl font-bold text-red-600">
                            Something went wrong
                        </h1>

                        <p className="mt-4 text-gray-600">
                            Please refresh the page.
                        </p>

                        <button
                            onClick={() => window.location.reload()}
                            className="mt-6 rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
                        >
                            Reload
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
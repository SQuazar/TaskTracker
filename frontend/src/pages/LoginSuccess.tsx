import {useNavigate} from "react-router-dom";
import {useEffect} from "react";
import {JWTService} from "@/lib/auth.tsx";

export const LoginSuccess = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (token) {
            JWTService.setToken(token);
            navigate("/");
        } else {
            navigate("/login");
        }
    }, [navigate])

    return <div>Авторизация через GitHub...</div>;
}
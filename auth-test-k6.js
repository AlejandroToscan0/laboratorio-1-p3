import http from 'k6/http';
import { check, sleep } from 'k6';

//configuración de test
export let options = {
    stages: [
        { duration: '10s', target: 10 }, //calentamiento
        { duration: '10s', target: 100 }, //carga sostenida
        { duration: '10s', target: 10 }, //enfriamiento
    ],
    thresholds: {
        http_req_duration: ['p(95) < 600'],
        http_req_failed: ['rate < 0.01'],
    }
}

//Generar correos únicos
function generarCorreo() {
    return `user_${__VU}_${__ITER}@test.com`;
}

//function que se ejecuta por cada usuario virtual en cada iteración
export default function () {
    //1. Generar los datos unicos para cada usuario
    const correo = generarCorreo();
    const contraseña = '123456';

    //2. Realizar el registro
    let resRegistro = http.post('http://localhost:3000/api/auth/register', JSON.stringify({
        correo: correo,
        contraseña: contraseña
    }), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
    check(resRegistro, {
        'Registro exitoso': (r) => r.status === 201
    });

    //3. Realizar el login
    let resLogin = http.post('http://localhost:3000/api/auth/login', JSON.stringify({
        correo: correo,
        contraseña: contraseña
    }), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
    check(resLogin, {
        'Login exitoso': (r) => r.status === 200,
        'Token recibido': (r) => r.json().token !== undefined
    });

    //esperar un segundo antes de repetir
    sleep(1);

}
// import { useEffect, useState } from "react";
// import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
// import { api } from "../api/api";
// import { useAuth } from "../context/AuthContext";
// // creating a emptyform 
// const EMPTY_FORM = {
//   name: "",
//   phone:'',
//   email:'',
//   address:''
// };
// // if server i not responding then show that error

// function errorText(err) {
//   return err.status ? err.message : "Could not reach the server. Please try again.";
// }

// // Shows the message in red under an input. Shows nothing when there is no message.
// function FieldError({ message }) {
//   return message ? <p style={{ color: "red" }}>{message}</p> : null;
// }

// // export function as the main function

// export default function CustomerForm(){
//     const { user } = useAuth();
//   const { id } = useParams(); // undefined on /products/new
//   const navigate = useNavigate();
//   const isEdit = Boolean(id);

// //   hooks that we need in function


// const [form, setForm] = useState(EMPTY_FORM);
//   const [fieldErrors, setFieldErrors] = useState({});
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(isEdit);
//   const [notFound, setNotFound] = useState(false);
//   const [submitting, setSubmitting] = useState(false);




// }

import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/'},sitemap:'https://bussigo.com/sitemap.xml',host:'https://bussigo.com'};}
